const { OPTIONAL_CRUD_MODULES, SYSTEM_CRUD_MODULES } = require("./registry");

function cloneModule(mod) {
  return JSON.parse(JSON.stringify(mod));
}

function resolveModuleDependencies(selectedKeys) {
  const selected = new Set(selectedKeys || []);
  const result = [];
  const visited = new Set();
  const visiting = new Set();

  function expand(key) {
    const mod = OPTIONAL_CRUD_MODULES[key];

    if (!mod || selected.has(key)) {
      return;
    }

    selected.add(key);

    for (const dep of mod.dependsOn || []) {
      expand(dep);
    }

    for (const autoKey of mod.autoSelects || []) {
      expand(autoKey);
    }

    if (Array.isArray(mod.anyDependsOn) && mod.anyDependsOn.length > 0) {
      const selectedAnyDeps = mod.anyDependsOn.filter((dep) => selected.has(dep));
      const anyDepsToInclude = selectedAnyDeps.length > 0 ? selectedAnyDeps : [mod.anyDependsOn[0]];

      for (const dep of anyDepsToInclude) {
        expand(dep);
      }
    }
  }

  Array.from(selected).forEach((key) => {
    const mod = OPTIONAL_CRUD_MODULES[key];

    if (!mod) {
      throw new Error("UNKNOWN_MODULE: " + key);
    }

    for (const dep of mod.dependsOn || []) {
      expand(dep);
    }

    for (const autoKey of mod.autoSelects || []) {
      expand(autoKey);
    }

    if (Array.isArray(mod.anyDependsOn) && mod.anyDependsOn.length > 0) {
      const selectedAnyDeps = mod.anyDependsOn.filter((dep) => selected.has(dep));
      const anyDepsToInclude = selectedAnyDeps.length > 0 ? selectedAnyDeps : [mod.anyDependsOn[0]];

      for (const dep of anyDepsToInclude) {
        expand(dep);
      }
    }
  });

  function visit(key) {
    const mod = OPTIONAL_CRUD_MODULES[key];

    if (!mod) {
      throw new Error("UNKNOWN_MODULE: " + key);
    }

    if (visited.has(key)) return;

    if (visiting.has(key)) {
      throw new Error("CIRCULAR_MODULE_DEPENDENCY: " + key);
    }

    visiting.add(key);

    for (const dep of mod.dependsOn || []) {
      visit(dep);
    }

    if (Array.isArray(mod.anyDependsOn) && mod.anyDependsOn.length > 0) {
      const selectedAnyDeps = mod.anyDependsOn.filter((dep) => selected.has(dep));

      if (selectedAnyDeps.length === 0) {
        throw new Error("MODULE_REQUIRES_AT_LEAST_ONE_OF: " + key + " -> " + mod.anyDependsOn.join(", "));
      }

      for (const dep of selectedAnyDeps) {
        visit(dep);
      }
    }

    visiting.delete(key);
    visited.add(key);
    result.push(key);
  }

  Array.from(selected).forEach(visit);

  return result;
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
  }

  next.tableChecks = (next.tableChecks || []).filter((check) => {
    const text = String(check);

    const optionalColumns = [
      "product_id",
      "service_id",
      "order_id",
      "cart_id",
      "customer_id",
      "payment_id",
      "sale_id"
    ];

    return optionalColumns.every((column) => {
      return !text.includes(column) || availableFieldNames.has(column);
    });
  });

  return next;
}
function getSelectedCrudModules(selectedModuleKeys, includeUsersCrud) {
  const resolvedKeys = resolveModuleDependencies(selectedModuleKeys);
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

  modules.push(cloneModule(SYSTEM_CRUD_MODULES.logs));

  if (installedKeys.has("customers")) {
    modules.push({
      key: "client_history",
      label: "Vista por cliente",
      routePath: "/client-history",
      special: "clientHistory",
      allowCreate: false,
      allowUpdate: false,
      allowDelete: false,
      fields: []
    });
  }

  if (!includeUsersCrud) {
    modules.push({
      key: "users_hidden",
      label: "Usuarios ocultos",
      routePath: "/users",
      special: "hiddenUsers",
      allowCreate: false,
      allowUpdate: false,
      allowDelete: false,
      fields: []
    });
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
