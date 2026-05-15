const { OPTIONAL_CRUD_MODULES, SYSTEM_CRUD_MODULES } = require("../modules/registry");
const { fileText } = require("../utils/project");

function getRelationRoutePath(moduleKey) {
  if (!moduleKey) return null;
  if (moduleKey === "users") return "/api/users";

  const mod = OPTIONAL_CRUD_MODULES[moduleKey] || SYSTEM_CRUD_MODULES[moduleKey];
  return mod ? "/api" + mod.routePath : null;
}

function getIdParamType(mod) {
  return String(mod.idSql || "").includes("UUID") ? "uuid" : "number";
}

function buildPublicModulesConfig(crudModules, includeUsersCrud) {
  const publicModules = crudModules
    .filter((mod) => mod.special !== "hiddenUsers")
    .map((mod) => {
      if (mod.special) {
        return {
          key: mod.key,
          label: mod.label,
          routePath: "/api" + mod.routePath,
          special: mod.special,
          allowCreate: false,
          allowUpdate: false,
          allowDelete: false,
          fields: []
        };
      }

      return {
        key: mod.key,
        label: mod.label,
        domain: mod.domain || "system",
        routePath: "/api" + mod.routePath,
        requiredFields: mod.requiredFields || [],
        permissions: mod.permissions || {
          read: true,
          create: false,
          update: false,
          delete: false
        },
        labelField: mod.labelField || "id",
        allowCreate: mod.allowCreate !== false,
        allowUpdate: mod.allowUpdate !== false,
        allowDelete: mod.allowDelete !== false,
        hideCreatedBy: Boolean(mod.hideCreatedBy),
        actions: mod.actions || [],
        fields: (mod.fields || []).map((field) => {
          const relation = field.relation
            ? {
                ...field.relation,
                routePath: getRelationRoutePath(field.relation.moduleKey)
              }
            : null;

          return {
            name: field.name,
            label: field.label,
            type: field.type,
            required: Boolean(field.required),
            readonly: Boolean(field.readonly),
            editable: field.editable !== false,
            createable: field.createable !== false,
            options: field.options || null,
            defaultValue: field.defaultValue ?? "",
            minValue: field.minValue ?? null,
            relation
          };
        })
      };
    });

  return "window.APP_CRUD_MODULES = " + JSON.stringify(publicModules, null, 2) + ";\nwindow.APP_INCLUDE_USERS_CRUD = " + JSON.stringify(includeUsersCrud) + ";\n";
}

function docsField(field) {
  return {
    name: field.name,
    label: field.label,
    type: field.type,
    required: Boolean(field.required),
    readonly: Boolean(field.readonly),
    virtual: Boolean(field.virtual),
    options: field.options || null,
    defaultValue: field.defaultValue ?? null,
    minValue: field.minValue ?? null,
    relation: field.relation || null
  };
}

function docsEndpointsForModule(mod) {
  if (mod.special) {
    if (mod.special === "logs") {
      return [
        {
          method: "GET",
          path: "/api" + mod.routePath,
          summary: "Listar logs del sistema",
          auth: true
        }
      ];
    }

    if (mod.special === "clientHistory") {
      return [
        {
          method: "GET",
          path: "/api" + mod.routePath + "/:id",
          summary: "Ver historial consolidado de un cliente",
          auth: true,
          params: [{ name: "id", type: "number", required: true }]
        }
      ];
    }

    return [];
  }

  const basePath = "/api" + mod.routePath;
  const idParamType = getIdParamType(mod);
  const endpoints = [
    {
      method: "GET",
      path: basePath,
      summary: "Listar " + mod.label,
      auth: true,
      query: [
        { name: "limit", type: "number" },
        { name: "offset", type: "number" },
        ...(mod.fields || []).filter((field) => !field.virtual).map((field) => ({
          name: field.name,
          type: field.type
        }))
      ]
    },
    {
      method: "GET",
      path: basePath + "/:id",
      summary: "Obtener " + mod.label + " por ID",
      auth: true,
      params: [{ name: "id", type: idParamType, required: true }]
    }
  ];

  if (mod.allowCreate !== false) {
    endpoints.push({
      method: "POST",
      path: basePath,
      summary: "Crear " + mod.label,
      auth: true,
      body: (mod.fields || []).filter((field) => !field.readonly && !field.virtual && field.createable !== false).map(docsField)
    });
  }

  if (mod.allowUpdate !== false) {
    endpoints.push({
      method: "PUT",
      path: basePath + "/:id",
      summary: "Actualizar " + mod.label,
      auth: true,
      params: [{ name: "id", type: idParamType, required: true }],
      body: (mod.fields || []).filter((field) => !field.readonly && !field.virtual && field.editable !== false).map(docsField)
    });
  }

  if (mod.allowDelete !== false) {
    endpoints.push({
      method: "DELETE",
      path: basePath + "/:id",
      summary: "Eliminar " + mod.label,
      auth: true,
      params: [{ name: "id", type: idParamType, required: true }]
    });
  }

  if (Array.isArray(mod.actions)) {
    for (const action of mod.actions) {
      endpoints.push({
        method: action.method || "POST",
        path: basePath + "/:id/" + action.routeSuffix,
        summary: action.label,
        auth: true,
        params: [{ name: "id", type: idParamType, required: true }]
      });
    }
  }

  return endpoints;
}

function buildDocsJson(projectName, crudModules) {
  const modules = crudModules
    .filter((mod) => mod.special !== "hiddenUsers")
    .map((mod) => ({
      key: mod.key,
      label: mod.label,
      domain: mod.domain || "system",
      tableName: mod.tableName || null,
      routePath: "/api" + mod.routePath,
      requiredFields: mod.requiredFields || [],
      permissions: mod.permissions || {
        read: true,
        create: mod.allowCreate !== false,
        update: mod.allowUpdate !== false,
        delete: mod.allowDelete !== false
      },
      dependsOn: mod.dependsOn || [],
      anyDependsOn: mod.anyDependsOn || [],
      special: mod.special || null,
      fields: (mod.fields || []).map(docsField),
      endpoints: docsEndpointsForModule(mod)
    }));

  return {
    title: projectName + " API",
    generatedAt: new Date().toISOString(),
    auth: {
      login: "POST /api/auth/login",
      logout: "POST /api/auth/logout",
      me: "GET /api/auth/me"
    },
    modules,
    endpoints: [
      {
        method: "POST",
        path: "/api/auth/login",
        summary: "Login administrador",
        auth: false,
        body: [
          { name: "email", label: "Email", type: "email", required: true },
          { name: "password", label: "Password", type: "password", required: true }
        ]
      },
      { method: "GET", path: "/api/auth/me", summary: "Sesion actual", auth: true },
      { method: "POST", path: "/api/auth/logout", summary: "Cerrar sesion", auth: true },
      { method: "GET", path: "/api/health", summary: "Estado del servicio", auth: false },
      ...modules.flatMap((mod) => mod.endpoints)
    ]
  };
}

function generatedDocsHtml() {
  return fileText(function () {/*
<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Documentacion API</title>
    <style>
      :root { color-scheme: dark; }
      body { margin: 0; font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #0b0d10; color: #e5e7eb; }
      main { max-width: 1100px; margin: 0 auto; padding: 28px 18px 56px; }
      h1, h2, h3, p { margin-top: 0; }
      header { margin-bottom: 24px; border-bottom: 1px solid #252a33; padding-bottom: 18px; }
      .module { margin-bottom: 22px; border: 1px solid #252a33; background: #111418; border-radius: 10px; padding: 16px; }
      .endpoint { border-top: 1px solid #252a33; padding: 12px 0; }
      .endpoint:first-of-type { border-top: 0; }
      .method { display: inline-block; min-width: 64px; margin-right: 10px; padding: 4px 8px; border-radius: 6px; text-align: center; font-size: 12px; font-weight: 700; }
      .GET { background: #123820; color: #86efac; }
      .POST { background: #3a280f; color: #fdba74; }
      .PUT { background: #102d42; color: #7dd3fc; }
      .DELETE { background: #3a1418; color: #fda4af; }
      code { color: #ffd580; }
      ul { padding-left: 20px; }
      .muted { color: #9ba7b7; }
    </style>
  </head>
  <body>
    <main>
      <header>
        <h1 id="title">Documentacion API</h1>
        <p class="muted">Generada desde los modulos reales exportados por el generador.</p>
      </header>
      <section id="root"></section>
    </main>
    <script>
      function listFields(fields) {
        if (!Array.isArray(fields) || fields.length === 0) return "";
        return "<ul>" + fields.map((field) => {
          const flags = [
            field.required ? "requerido" : null,
            field.readonly ? "solo lectura" : null,
            field.virtual ? "virtual" : null
          ].filter(Boolean).join(", ");
          return "<li><code>" + field.name + "</code> - " + field.type + (flags ? " - " + flags : "") + "</li>";
        }).join("") + "</ul>";
      }

      fetch("/docs.json")
        .then((response) => response.json())
        .then((docs) => {
          document.getElementById("title").textContent = docs.title;
          document.getElementById("root").innerHTML = docs.modules.map((mod) => {
            const endpoints = mod.endpoints.map((endpoint) => {
              const body = endpoint.body ? "<p><strong>Body</strong></p>" + listFields(endpoint.body) : "";
              const query = endpoint.query ? "<p><strong>Query:</strong> " + endpoint.query.map((item) => "<code>" + item.name + "</code>").join(", ") + "</p>" : "";
              return "<div class='endpoint'><p><span class='method " + endpoint.method + "'>" + endpoint.method + "</span><code>" + endpoint.path + "</code></p><p>" + endpoint.summary + "</p>" + query + body + "</div>";
            }).join("");
            return "<article class='module'><h2>" + mod.label + "</h2><p class='muted'><code>" + mod.routePath + "</code></p><h3>Campos</h3>" + listFields(mod.fields) + "<h3>Endpoints</h3>" + endpoints + "</article>";
          }).join("");
        });
    </script>
  </body>
</html>
*/});
}

module.exports = {
  buildPublicModulesConfig,
  docsField,
  docsEndpointsForModule,
  buildDocsJson,
  generatedDocsHtml
};
