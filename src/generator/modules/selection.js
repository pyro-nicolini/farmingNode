const {
  OPTIONAL_CRUD_MODULES,
  CORE_CRUD_MODULE_KEYS,
  DOMAIN_MODULES,
  DOMAIN_ORDER,
  MODULE_ORDER,
  SYSTEM_CRUD_MODULES
} = require("./registry");

function cloneModule(mod) {
  return JSON.parse(JSON.stringify(mod));
}

function getModuleDomain(moduleKey) {
  if (CORE_CRUD_MODULE_KEYS.includes(moduleKey)) {
    return "core";
  }

  for (const [domainKey, domain] of Object.entries(DOMAIN_MODULES)) {
    if ((domain.modules || []).includes(moduleKey)) {
      return domainKey;
    }
  }

  return "system";
}

function attachDerivedMetadata(mod) {
  const next = mod;

  next.domain = next.domain || getModuleDomain(next.key);
  next.requiredFields = (next.fields || [])
    .filter((field) => field.required && !field.virtual && field.createable !== false)
    .map((field) => field.name);
  next.permissions = {
    read: true,
    create: next.allowCreate !== false,
    update: next.allowUpdate !== false,
    delete: next.allowDelete !== false
  };

  return next;
}

function resolveModuleDependencies(selectedDomainKeys) {
  const selectedDomains = new Set(selectedDomainKeys || []);
  const visitedDomains = new Set();
  const visitingDomains = new Set();

  function ensureDomain(domainKey) {
    const domain = DOMAIN_MODULES[domainKey];

    if (!domain) {
      throw new Error("UNKNOWN_DOMAIN: " + domainKey);
    }

    if (visitedDomains.has(domainKey)) {
      return;
    }

    if (visitingDomains.has(domainKey)) {
      throw new Error("CIRCULAR_DOMAIN_DEPENDENCY: " + domainKey);
    }

    visitingDomains.add(domainKey);

    for (const dep of domain.dependsOn || []) {
      selectedDomains.add(dep);
      ensureDomain(dep);
    }

    if (Array.isArray(domain.anyDependsOn) && domain.anyDependsOn.length > 0) {
      const selectedAnyDeps = domain.anyDependsOn.filter((dep) => selectedDomains.has(dep));

      if (selectedAnyDeps.length === 0) {
        const fallbackDomain = domain.anyDependsOn[0];
        selectedDomains.add(fallbackDomain);
        ensureDomain(fallbackDomain);
      } else {
        for (const dep of selectedAnyDeps) {
          ensureDomain(dep);
        }
      }
    }

    visitingDomains.delete(domainKey);
    visitedDomains.add(domainKey);
  }

  Array.from(selectedDomains).forEach(ensureDomain);

  const installedModuleKeys = new Set(CORE_CRUD_MODULE_KEYS);

  for (const domainKey of DOMAIN_ORDER) {
    if (!selectedDomains.has(domainKey)) continue;

    const domain = DOMAIN_MODULES[domainKey];

    for (const moduleKey of domain.modules) {
      installedModuleKeys.add(moduleKey);
    }
  }

  return MODULE_ORDER.filter((key) => installedModuleKeys.has(key));
}

function filterRuntimeModule(mod, installedKeys) {
  const next = cloneModule(mod);

  next.fields = (next.fields || []).filter((field) => {
    if (field.optionalRelation && field.relation && !installedKeys.has(field.relation.moduleKey)) {
      return false;
    }

    return true;
  });

  const availableFieldNames = new Set(
    next.fields
      .filter((field) => !field.virtual)
      .map((field) => field.name)
  );

  if (Array.isArray(next.constraints)) {
    next.constraints = next.constraints
      .map((constraint) => ({
        ...constraint,
        fields: (constraint.fields || []).filter((fieldName) => availableFieldNames.has(fieldName))
      }))
      .filter((constraint) => constraint.fields.length > 0);
  }

  if (next.priceSnapshot && Array.isArray(next.priceSnapshot.sources)) {
    next.priceSnapshot.sources = next.priceSnapshot.sources.filter((source) => {
      return availableFieldNames.has(source.relationField);
    });

    if (next.priceSnapshot.sources.length === 0) {
      next.priceSnapshot = null;
    }
  }

  if (Array.isArray(next.autoFields)) {
    next.autoFields = next.autoFields.filter((field) => {
      return availableFieldNames.has(field.targetField) && availableFieldNames.has(field.sourceRelationField);
    });
  }

  next.tableChecks = (next.tableChecks || []).filter((check) => {
    const text = String(check);
    const optionalColumns = [
      "product_id",
      "service_id",
      "order_id",
      "cart_id",
      "quote_id",
      "customer_id",
      "payment_id",
      "sales_document_id",
      "supplier_id",
      "category_id"
    ];

    return optionalColumns.every((column) => {
      return !text.includes(column) || availableFieldNames.has(column);
    });
  });

  return attachDerivedMetadata(next);
}

function getSelectedCrudModules(selectedDomainKeys, includeUsersCrud) {
  const resolvedKeys = resolveModuleDependencies(selectedDomainKeys);
  const installedKeys = new Set(resolvedKeys);
  const modules = resolvedKeys.map((key) => filterRuntimeModule(OPTIONAL_CRUD_MODULES[key], installedKeys));

  if (installedKeys.has("carts") && installedKeys.has("cart_items") && installedKeys.has("orders") && installedKeys.has("order_items")) {
    const carts = modules.find((mod) => mod.key === "carts");

    if (carts) {
      carts.actions = [
        {
          key: "convert_to_order",
          label: "Convertir en orden",
          method: "POST",
          routeSuffix: "convert-to-order"
        }
      ];
    }
  }

  if (installedKeys.has("quotes") && installedKeys.has("quote_items") && installedKeys.has("orders") && installedKeys.has("order_items")) {
    const quotes = modules.find((mod) => mod.key === "quotes");

    if (quotes) {
      quotes.actions = [
        {
          key: "convert_to_order",
          label: "Convertir en orden",
          method: "POST",
          routeSuffix: "convert-to-order"
        }
      ];
    }
  }

  modules.push(attachDerivedMetadata(cloneModule(SYSTEM_CRUD_MODULES.logs)));

  modules.push(attachDerivedMetadata({
    key: "client_history",
    label: "Vista por cliente",
    routePath: "/client-history",
    special: "clientHistory",
    allowCreate: false,
    allowUpdate: false,
    allowDelete: false,
    fields: []
  }));

  if (!includeUsersCrud) {
    modules.push(attachDerivedMetadata({
      key: "users_hidden",
      label: "Usuarios ocultos",
      routePath: "/users",
      special: "hiddenUsers",
      allowCreate: false,
      allowUpdate: false,
      allowDelete: false,
      fields: []
    }));
  }

  return modules;
}

function getInstalledKeys(crudModules) {
  return new Set(crudModules.filter((mod) => !mod.special).map((mod) => mod.key));
}

function getSchemaModules(crudModules) {
  return crudModules.filter((mod) => !mod.special || mod.key === "logs");
}

module.exports = {
  cloneModule,
  resolveModuleDependencies,
  filterRuntimeModule,
  getSelectedCrudModules,
  getInstalledKeys,
  getSchemaModules
};
