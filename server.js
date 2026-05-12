const express = require("express");
const path = require("path");
const fs = require("fs/promises");

const app = express();
const PORT = Number(process.env.PORT || 3000);
const GENERATED_ROOT = path.resolve(__dirname, "generated");

const OPTIONAL_CRUD_MODULES = {
  customers: {
    key: "customers",
    label: "Clientes",
    tableName: "customers",
    routePath: "/customers",
    dependsOn: [],
    labelField: "name",
    idSql: "id BIGSERIAL PRIMARY KEY",
    allowCreate: true,
    allowUpdate: true,
    allowDelete: true,
    fields: [
      { name: "name", label: "Nombre", type: "text", sql: "VARCHAR(160) NOT NULL", required: true },
      { name: "email", label: "Email", type: "email", sql: "VARCHAR(180) NOT NULL", required: true },
      { name: "phone", label: "Telefono", type: "text", sql: "VARCHAR(60) NOT NULL", required: true },
      { name: "status", label: "Estado", type: "select", sql: "VARCHAR(30) NOT NULL DEFAULT 'activo'", options: ["activo", "inactivo"], defaultValue: "activo" }
    ]
  },

  products: {
    key: "products",
    label: "Productos",
    tableName: "products",
    routePath: "/products",
    dependsOn: [],
    labelField: "name",
    idSql: "id BIGSERIAL PRIMARY KEY",
    allowCreate: true,
    allowUpdate: true,
    allowDelete: true,
    tableChecks: ["price_net >= 0", "stock >= 0"],
    fields: [
      { name: "name", label: "Nombre", type: "text", sql: "VARCHAR(160) NOT NULL", required: true },
      { name: "description", label: "Descripcion", type: "textarea", sql: "TEXT" },
      { name: "price_net", label: "Precio neto catalogo", type: "number", sql: "INTEGER NOT NULL DEFAULT 0", defaultValue: 0 },
      { name: "stock", label: "Stock", type: "number", sql: "INTEGER NOT NULL DEFAULT 0", defaultValue: 0 },
      { name: "status", label: "Estado", type: "select", sql: "VARCHAR(30) NOT NULL DEFAULT 'activo'", options: ["activo", "inactivo"], defaultValue: "activo" }
    ]
  },

  services: {
    key: "services",
    label: "Servicios",
    tableName: "services",
    routePath: "/services",
    dependsOn: [],
    labelField: "name",
    idSql: "id BIGSERIAL PRIMARY KEY",
    allowCreate: true,
    allowUpdate: true,
    allowDelete: true,
    tableChecks: ["base_price_net >= 0"],
    fields: [
      { name: "name", label: "Nombre", type: "text", sql: "VARCHAR(160) NOT NULL", required: true },
      { name: "description", label: "Descripcion", type: "textarea", sql: "TEXT" },
      { name: "base_price_net", label: "Precio base neto", type: "number", sql: "INTEGER NOT NULL DEFAULT 0", defaultValue: 0 },
      { name: "status", label: "Estado", type: "select", sql: "VARCHAR(30) NOT NULL DEFAULT 'activo'", options: ["activo", "inactivo"], defaultValue: "activo" }
    ]
  },

  carts: {
    key: "carts",
    label: "Carritos",
    tableName: "carts",
    routePath: "/carts",
    dependsOn: ["customers"],
    labelField: "id",
    idSql: "id BIGSERIAL PRIMARY KEY",
    allowCreate: true,
    allowUpdate: true,
    allowDelete: true,
    hideCreatedBy: true,
    listView: "v_cart_summary",
    fields: [
      {
        name: "customer_id",
        label: "Cliente",
        type: "relation",
        sql: "BIGINT",
        references: { table: "customers", column: "id", onDelete: "SET NULL" },
        relation: { moduleKey: "customers", labelField: "name" }
      },
      { name: "status", label: "Estado", type: "select", sql: "VARCHAR(30) NOT NULL DEFAULT 'abierto'", options: ["abierto", "convertido", "abandonado", "cancelado"], defaultValue: "abierto" },
      { name: "item_count", label: "Items", type: "number", sql: "INTEGER", readonly: true, virtual: true },
      { name: "total_net", label: "Total neto", type: "number", sql: "INTEGER", readonly: true, virtual: true }
    ]
  },

  cart_items: {
    key: "cart_items",
    label: "Items de carrito",
    tableName: "cart_items",
    routePath: "/cart-items",
    dependsOn: ["carts"],
    anyDependsOn: ["products", "services"],
    labelField: "id",
    idSql: "id BIGSERIAL PRIMARY KEY",
    allowCreate: true,
    allowUpdate: true,
    allowDelete: true,
    hideCreatedBy: true,
    constraints: [
      { type: "exactlyOneOf", fields: ["product_id", "service_id"], message: "SELECCIONA_PRODUCTO_O_SERVICIO" }
    ],
    priceSnapshot: {
      targetField: "unit_price_net_snapshot",
      sources: [
        { relationField: "product_id", table: "products", priceColumn: "price_net" },
        { relationField: "service_id", table: "services", priceColumn: "base_price_net" }
      ]
    },
tableChecks: [
  "quantity > 0",
  "unit_price_net_snapshot >= 0"
],
    fields: [
      {
        name: "cart_id",
        label: "Carrito",
        type: "relation",
        sql: "BIGINT NOT NULL",
        required: true,
        references: { table: "carts", column: "id", onDelete: "CASCADE" },
        relation: { moduleKey: "carts", labelField: "id" }
      },
      {
        name: "product_id",
        label: "Producto",
        type: "relation",
        sql: "BIGINT",
        optionalRelation: true,
        references: { table: "products", column: "id", onDelete: "SET NULL" },
        relation: { moduleKey: "products", labelField: "name" }
      },
      {
        name: "service_id",
        label: "Servicio",
        type: "relation",
        sql: "BIGINT",
        optionalRelation: true,
        references: { table: "services", column: "id", onDelete: "SET NULL" },
        relation: { moduleKey: "services", labelField: "name" }
      },
      { name: "description", label: "Descripcion", type: "text", sql: "VARCHAR(180)" },
      { name: "quantity", label: "Cantidad", type: "number", sql: "INTEGER NOT NULL DEFAULT 1", defaultValue: 1, required: true },
      { name: "unit_price_net_snapshot", label: "Precio unitario neto", type: "number", sql: "INTEGER NOT NULL DEFAULT 0", readonly: true },
      { name: "line_total_net", label: "Subtotal item", type: "number", sql: "INTEGER GENERATED ALWAYS AS (quantity * unit_price_net_snapshot) STORED", readonly: true }
    ]
  },

  orders: {
    key: "orders",
    label: "Ordenes",
    tableName: "orders",
    routePath: "/orders",
    dependsOn: ["customers", "carts"],
    labelField: "id",
    idSql: "id BIGSERIAL PRIMARY KEY",
    allowCreate: false,
    allowUpdate: true,
    allowDelete: false,
    hideCreatedBy: true,
    listView: "v_order_summary",
    fields: [
      {
        name: "cart_id",
        label: "Carrito origen",
        type: "relation",
        sql: "BIGINT",
        readonly: true,
        references: { table: "carts", column: "id", onDelete: "SET NULL" },
        relation: { moduleKey: "carts", labelField: "id" }
      },
      {
        name: "customer_id",
        label: "Cliente",
        type: "relation",
        sql: "BIGINT NOT NULL",
        readonly: true,
        required: true,
        references: { table: "customers", column: "id", onDelete: "RESTRICT" },
        relation: { moduleKey: "customers", labelField: "name" }
      },
      { name: "status", label: "Estado", type: "select", sql: "VARCHAR(30) NOT NULL DEFAULT 'pendiente'", options: ["pendiente", "confirmada", "completada", "cancelada"], defaultValue: "pendiente" },
      { name: "notes", label: "Notas", type: "textarea", sql: "TEXT" },
      { name: "item_count", label: "Items", type: "number", sql: "INTEGER", readonly: true, virtual: true },
      { name: "subtotal_net", label: "Subtotal neto", type: "number", sql: "INTEGER", readonly: true, virtual: true },
      { name: "paid_total", label: "Total pagado", type: "number", sql: "INTEGER", readonly: true, virtual: true },
      { name: "balance_due", label: "Saldo", type: "number", sql: "INTEGER", readonly: true, virtual: true }
    ]
  },

  order_items: {
    key: "order_items",
    label: "Items de orden",
    tableName: "order_items",
    routePath: "/order-items",
    dependsOn: ["orders"],
    anyDependsOn: ["products", "services"],
    labelField: "id",
    idSql: "id BIGSERIAL PRIMARY KEY",
    allowCreate: false,
    allowUpdate: false,
    allowDelete: false,
    hideCreatedBy: true,
    constraints: [
      { type: "exactlyOneOf", fields: ["product_id", "service_id"], message: "SELECCIONA_PRODUCTO_O_SERVICIO" }
    ],
tableChecks: [
  "quantity > 0",
  "unit_price_net_snapshot >= 0"
],
    fields: [
      {
        name: "order_id",
        label: "Orden",
        type: "relation",
        sql: "BIGINT NOT NULL",
        readonly: true,
        references: { table: "orders", column: "id", onDelete: "CASCADE" },
        relation: { moduleKey: "orders", labelField: "id" }
      },
      {
        name: "product_id",
        label: "Producto",
        type: "relation",
        sql: "BIGINT",
        readonly: true,
        optionalRelation: true,
        references: { table: "products", column: "id", onDelete: "SET NULL" },
        relation: { moduleKey: "products", labelField: "name" }
      },
      {
        name: "service_id",
        label: "Servicio",
        type: "relation",
        sql: "BIGINT",
        readonly: true,
        optionalRelation: true,
        references: { table: "services", column: "id", onDelete: "SET NULL" },
        relation: { moduleKey: "services", labelField: "name" }
      },
      { name: "description", label: "Descripcion", type: "text", sql: "VARCHAR(180)", readonly: true },
      { name: "quantity", label: "Cantidad", type: "number", sql: "INTEGER NOT NULL DEFAULT 1", readonly: true },
      { name: "unit_price_net_snapshot", label: "Precio unitario neto", type: "number", sql: "INTEGER NOT NULL DEFAULT 0", readonly: true },
      { name: "line_total_net", label: "Subtotal item", type: "number", sql: "INTEGER GENERATED ALWAYS AS (quantity * unit_price_net_snapshot) STORED", readonly: true }
    ]
  },

  payments: {
    key: "payments",
    label: "Pagos",
    tableName: "payments",
    routePath: "/payments",
    dependsOn: ["orders", "order_items"],
    labelField: "id",
    idSql: "id BIGSERIAL PRIMARY KEY",
    allowCreate: true,
    allowUpdate: false,
    allowDelete: true,
    autoFields: [
      { targetField: "customer_id", sourceRelationField: "order_id", sourceTable: "orders", sourceColumn: "customer_id" }
    ],
    tableChecks: ["amount > 0"],
    fields: [
      {
        name: "order_id",
        label: "Orden",
        type: "relation",
        sql: "BIGINT NOT NULL",
        required: true,
        editable: false,
        references: { table: "orders", column: "id", onDelete: "RESTRICT" },
        relation: { moduleKey: "orders", labelField: "id" }
      },
      {
        name: "customer_id",
        label: "Cliente",
        type: "relation",
        sql: "BIGINT NOT NULL",
        readonly: true,
        references: { table: "customers", column: "id", onDelete: "RESTRICT" },
        relation: { moduleKey: "customers", labelField: "name" }
      },
      { name: "reference", label: "Referencia opcional", type: "text", sql: "VARCHAR(120)", editable: false },
      { name: "amount", label: "Monto pagado", type: "number", sql: "INTEGER NOT NULL", required: true, minValue: 1, editable: false },
      { name: "method", label: "Metodo", type: "select", sql: "VARCHAR(40) NOT NULL DEFAULT 'manual'", options: ["manual", "transferencia", "tarjeta", "pasarela"], defaultValue: "manual" },
      { name: "status", label: "Estado", type: "select", sql: "VARCHAR(30) NOT NULL DEFAULT 'pendiente'", options: ["pendiente", "pagado", "fallido", "reembolsado"], defaultValue: "pendiente" },
      { name: "paid_at", label: "Fecha pago", type: "date", sql: "DATE NOT NULL", required: true }
    ]
  },

  sales: {
    key: "sales",
    label: "Ventas",
    tableName: "ventas",
    routePath: "/ventas",
    dependsOn: ["payments"],
    labelField: "folio_number",
    idSql: "id UUID PRIMARY KEY DEFAULT gen_random_uuid()",
    allowCreate: true,
    allowUpdate: true,
    allowDelete: true,
    autoFields: [
      { targetField: "order_id", sourceRelationField: "payment_id", sourceTable: "payments", sourceColumn: "order_id" },
      { targetField: "customer_id", sourceRelationField: "payment_id", sourceTable: "payments", sourceColumn: "customer_id" }
    ],
    fields: [
      {
        name: "payment_id",
        label: "Pago",
        type: "relation",
        sql: "BIGINT NOT NULL",
        required: true,
        editable: false,
        references: { table: "payments", column: "id", onDelete: "RESTRICT" },
        relation: { moduleKey: "payments", labelField: "id" }
      },
      {
        name: "order_id",
        label: "Orden",
        type: "relation",
        sql: "BIGINT NOT NULL",
        readonly: true,
        references: { table: "orders", column: "id", onDelete: "RESTRICT" },
        relation: { moduleKey: "orders", labelField: "id" }
      },
      {
        name: "customer_id",
        label: "Cliente",
        type: "relation",
        sql: "BIGINT NOT NULL",
        readonly: true,
        references: { table: "customers", column: "id", onDelete: "RESTRICT" },
        relation: { moduleKey: "customers", labelField: "name" }
      },
      { name: "document_type", label: "Tipo documento", type: "select", sql: "VARCHAR(30) NOT NULL DEFAULT 'boleta'", options: ["boleta", "factura"], defaultValue: "boleta" },
      { name: "folio_number", label: "Folio manual", type: "text", sql: "VARCHAR(80) NOT NULL UNIQUE", required: true },
      { name: "status", label: "Estado", type: "select", sql: "VARCHAR(30) NOT NULL DEFAULT 'borrador'", options: ["borrador", "emitida", "pagada", "anulada"], defaultValue: "borrador" },
      { name: "issued_at", label: "Fecha emision", type: "date", sql: "DATE" },
      { name: "notes", label: "Notas", type: "textarea", sql: "TEXT" }
    ]
  },

  purchases: {
    key: "purchases",
    label: "Compras",
    tableName: "compras",
    routePath: "/compras",
    dependsOn: [],
    labelField: "description",
    idSql: "id BIGSERIAL PRIMARY KEY",
    allowCreate: true,
    allowUpdate: true,
    allowDelete: true,
    tableChecks: ["amount > 0"],
    fields: [
      { name: "document_type", label: "Tipo compra", type: "select", sql: "VARCHAR(40) NOT NULL DEFAULT 'compra_informal'", options: ["factura_compra", "boleta_consumo", "compra_informal"], defaultValue: "compra_informal", required: true },
      { name: "supplier_name", label: "Proveedor", type: "text", sql: "VARCHAR(160)" },
      { name: "folio_number", label: "Folio / numero", type: "text", sql: "VARCHAR(80)" },
      { name: "description", label: "Descripcion", type: "text", sql: "VARCHAR(220) NOT NULL", required: true },
      { name: "amount", label: "Monto compra", type: "number", sql: "INTEGER NOT NULL", required: true, minValue: 1 },
      { name: "purchased_at", label: "Fecha compra", type: "date", sql: "DATE NOT NULL", required: true },
      { name: "payment_method", label: "Medio de pago", type: "select", sql: "VARCHAR(40) NOT NULL DEFAULT 'manual'", options: ["manual", "efectivo", "transferencia", "tarjeta", "otro"], defaultValue: "manual" },
      { name: "notes", label: "Notas", type: "textarea", sql: "TEXT" }
    ]
  },

  expenses: {
    key: "expenses",
    label: "Gastos",
    tableName: "gastos",
    routePath: "/gastos",
    dependsOn: [],
    labelField: "description",
    idSql: "id BIGSERIAL PRIMARY KEY",
    allowCreate: true,
    allowUpdate: true,
    allowDelete: true,
    tableChecks: ["amount > 0"],
    fields: [
      { name: "expense_type", label: "Tipo gasto", type: "select", sql: "VARCHAR(50) NOT NULL DEFAULT 'gasto_informal_negocio'", options: ["compra_con_factura", "compra_con_boleta", "compra_informal", "gasto_informal_negocio", "pago_honorarios", "sueldo", "otro"], defaultValue: "gasto_informal_negocio", required: true },
      { name: "description", label: "Descripcion", type: "text", sql: "VARCHAR(220) NOT NULL", required: true },
      { name: "recipient_name", label: "Proveedor / receptor", type: "text", sql: "VARCHAR(160)" },
      { name: "amount", label: "Monto gasto", type: "number", sql: "INTEGER NOT NULL", required: true, minValue: 1 },
      { name: "spent_at", label: "Fecha gasto", type: "date", sql: "DATE NOT NULL", required: true },
      { name: "payment_method", label: "Medio de pago", type: "select", sql: "VARCHAR(40) NOT NULL DEFAULT 'manual'", options: ["manual", "efectivo", "transferencia", "tarjeta", "otro"], defaultValue: "manual" },
      { name: "notes", label: "Notas", type: "textarea", sql: "TEXT" }
    ]
  },

  images: {
    key: "images",
    label: "Imagenes",
    tableName: "images",
    routePath: "/images",
    dependsOn: [],
    anyDependsOn: ["products", "services"],
    labelField: "title",
    idSql: "id BIGSERIAL PRIMARY KEY",
    allowCreate: true,
    allowUpdate: true,
    allowDelete: true,
    constraints: [
      { type: "atLeastOneOf", fields: ["product_id", "service_id"], message: "DEBE_VINCULAR_PRODUCTO_O_SERVICIO" }
    ],
    fields: [
      {
        name: "product_id",
        label: "Producto",
        type: "relation",
        sql: "BIGINT",
        optionalRelation: true,
        references: { table: "products", column: "id", onDelete: "CASCADE" },
        relation: { moduleKey: "products", labelField: "name" }
      },
      {
        name: "service_id",
        label: "Servicio",
        type: "relation",
        sql: "BIGINT",
        optionalRelation: true,
        references: { table: "services", column: "id", onDelete: "CASCADE" },
        relation: { moduleKey: "services", labelField: "name" }
      },
      { name: "title", label: "Titulo", type: "text", sql: "VARCHAR(160)" },
      { name: "url", label: "URL imagen", type: "text", sql: "TEXT NOT NULL", required: true },
      { name: "alt_text", label: "Texto alternativo", type: "text", sql: "VARCHAR(200)" },
      { name: "sort_order", label: "Orden", type: "number", sql: "INTEGER NOT NULL DEFAULT 0", defaultValue: 0 },
      { name: "status", label: "Estado", type: "select", sql: "VARCHAR(30) NOT NULL DEFAULT 'activo'", options: ["activo", "inactivo"], defaultValue: "activo" }
    ]
  },

  documents: {
    key: "documents",
    label: "Documentos",
    tableName: "documents",
    routePath: "/documents",
    dependsOn: ["customers"],
    labelField: "title",
    idSql: "id BIGSERIAL PRIMARY KEY",
    allowCreate: true,
    allowUpdate: true,
    allowDelete: true,
    constraints: [
      { type: "atLeastOneOf", fields: ["customer_id", "order_id", "payment_id", "sale_id", "product_id", "service_id"], message: "DEBE_VINCULAR_DOCUMENTO" }
    ],
    fields: [
      {
        name: "customer_id",
        label: "Cliente",
        type: "relation",
        sql: "BIGINT",
        references: { table: "customers", column: "id", onDelete: "CASCADE" },
        relation: { moduleKey: "customers", labelField: "name" }
      },
      {
        name: "order_id",
        label: "Orden",
        type: "relation",
        sql: "BIGINT",
        optionalRelation: true,
        references: { table: "orders", column: "id", onDelete: "CASCADE" },
        relation: { moduleKey: "orders", labelField: "id" }
      },
      {
        name: "payment_id",
        label: "Pago",
        type: "relation",
        sql: "BIGINT",
        optionalRelation: true,
        references: { table: "payments", column: "id", onDelete: "CASCADE" },
        relation: { moduleKey: "payments", labelField: "id" }
      },
      {
        name: "sale_id",
        label: "Venta",
        type: "relation",
        sql: "UUID",
        optionalRelation: true,
        references: { table: "ventas", column: "id", onDelete: "CASCADE" },
        relation: { moduleKey: "sales", labelField: "folio_number" }
      },
      {
        name: "product_id",
        label: "Producto",
        type: "relation",
        sql: "BIGINT",
        optionalRelation: true,
        references: { table: "products", column: "id", onDelete: "CASCADE" },
        relation: { moduleKey: "products", labelField: "name" }
      },
      {
        name: "service_id",
        label: "Servicio",
        type: "relation",
        sql: "BIGINT",
        optionalRelation: true,
        references: { table: "services", column: "id", onDelete: "CASCADE" },
        relation: { moduleKey: "services", labelField: "name" }
      },
      { name: "title", label: "Titulo", type: "text", sql: "VARCHAR(160) NOT NULL", required: true },
      { name: "document_type", label: "Tipo", type: "select", sql: "VARCHAR(40) NOT NULL DEFAULT 'archivo'", options: ["archivo", "contrato", "comprobante", "factura", "boleta", "otro"], defaultValue: "archivo" },
      { name: "url", label: "URL documento", type: "text", sql: "TEXT NOT NULL", required: true },
      { name: "status", label: "Estado", type: "select", sql: "VARCHAR(30) NOT NULL DEFAULT 'activo'", options: ["activo", "inactivo", "archivado"], defaultValue: "activo" }
    ]
  },

  tasks: {
    key: "tasks",
    label: "Tareas / seguimiento",
    tableName: "tasks",
    routePath: "/tasks",
    dependsOn: ["customers", "orders"],
    labelField: "title",
    idSql: "id BIGSERIAL PRIMARY KEY",
    allowCreate: true,
    allowUpdate: true,
    allowDelete: true,
    fields: [
      { name: "title", label: "Titulo", type: "text", sql: "VARCHAR(180) NOT NULL", required: true },
      { name: "description", label: "Descripcion", type: "textarea", sql: "TEXT" },
      {
        name: "customer_id",
        label: "Cliente",
        type: "relation",
        sql: "BIGINT",
        references: { table: "customers", column: "id", onDelete: "SET NULL" },
        relation: { moduleKey: "customers", labelField: "name" }
      },
      {
        name: "order_id",
        label: "Orden",
        type: "relation",
        sql: "BIGINT",
        references: { table: "orders", column: "id", onDelete: "SET NULL" },
        relation: { moduleKey: "orders", labelField: "id" }
      },
      { name: "priority", label: "Prioridad", type: "select", sql: "VARCHAR(30) NOT NULL DEFAULT 'normal'", options: ["baja", "normal", "alta"], defaultValue: "normal" },
      { name: "status", label: "Estado", type: "select", sql: "VARCHAR(30) NOT NULL DEFAULT 'pendiente'", options: ["pendiente", "realizada", "cancelada"], defaultValue: "pendiente" }
    ]
  }
};

const SYSTEM_CRUD_MODULES = {
  logs: {
    key: "logs",
    label: "Logs",
    tableName: "logs",
    routePath: "/logs",
    dependsOn: [],
    labelField: "action",
    idSql: "id BIGSERIAL PRIMARY KEY",
    allowCreate: false,
    allowUpdate: false,
    allowDelete: false,
    special: "logs",
    schemaManaged: true,
    fields: [
      { name: "user_id", label: "Usuario", type: "relation", sql: "UUID", relation: null },
      { name: "action", label: "Accion", type: "text", sql: "VARCHAR(120)" },
      { name: "entity", label: "Entidad", type: "text", sql: "VARCHAR(120)" },
      { name: "entity_id", label: "ID entidad", type: "text", sql: "TEXT" },
      { name: "relations", label: "Relaciones", type: "json", sql: "JSONB" },
      { name: "metadata", label: "Metadata", type: "json", sql: "JSONB" }
    ]
  }
};

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

function fileText(fn, vars = {}) {
  const source = fn.toString();
  let content = source.slice(source.indexOf("/*") + 2, source.lastIndexOf("*/"));
  content = content.replace(/^\n/, "").replace(/\n\s*$/, "\n");

  for (const key of Object.keys(vars)) {
    content = content.replaceAll("__" + key + "__", String(vars[key]));
  }

  return content;
}

function sanitizeProjectName(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-_]/g, "")
    .replace(/-+/g, "-")
    .slice(0, 60);
}

function toDatabaseName(projectName) {
  return String(projectName || "")
    .trim()
    .toLowerCase()
    .replace(/-/g, "_")
    .replace(/[^a-z0-9_]/g, "")
    .replace(/^([0-9])/, "db_$1")
    .slice(0, 60);
}

function normalizePostgresConfig(value) {
  return {
    user: String(value?.user || "postgres").trim(),
    password: String(value?.password || "postgres"),
    host: String(value?.host || "localhost").trim(),
    port: Number(value?.port || 5432)
  };
}
function normalizeAdminConfig(value) {
  return {
    email: String(value?.email || "admin@admin.com").trim().toLowerCase(),
    password: String(value?.password || "admin1234")
  };
}
function escapeEnvValue(value) {
  const text = String(value ?? "");
  return /[\s#"'\\]/.test(text) ? JSON.stringify(text) : text;
}

async function writeFiles(baseDir, files) {
  for (const [relativePath, content] of Object.entries(files)) {
    const absolutePath = path.join(baseDir, relativePath);
    await fs.mkdir(path.dirname(absolutePath), { recursive: true });
    await fs.writeFile(absolutePath, content, "utf8");
  }
}

function addPrefix(prefix, files) {
  return Object.fromEntries(
    Object.entries(files).map(([filePath, content]) => [
      path.join(prefix, filePath).replaceAll("\\", "/"),
      content
    ])
  );
}

function cloneModule(mod) {
  return JSON.parse(JSON.stringify(mod));
}

function resolveModuleDependencies(selectedKeys) {
  const selected = new Set(selectedKeys || []);
  const result = [];
  const visited = new Set();
  const visiting = new Set();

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

function buildColumnSql(field) {
  if (field.virtual) return null;

  let sql = `  ${field.name} ${field.sql}`;

  if (field.references) {
    sql += ` REFERENCES ${field.references.table}(${field.references.column || "id"})`;

    if (field.references.onDelete) {
      sql += ` ON DELETE ${field.references.onDelete}`;
    }
  }

  return sql;
}

function buildAddColumnSql(mod, field) {
  if (field.virtual) return null;

  let sql = `ALTER TABLE IF EXISTS ${mod.tableName} ADD COLUMN IF NOT EXISTS ${field.name} ${field.sql}`;

  if (field.references) {
    sql += ` REFERENCES ${field.references.table}(${field.references.column || "id"})`;

    if (field.references.onDelete) {
      sql += ` ON DELETE ${field.references.onDelete}`;
    }
  }

  return sql + ";";
}

function buildConstraintChecks(mod) {
  const fieldNames = new Set(
    (mod.fields || [])
      .filter((field) => !field.virtual)
      .map((field) => field.name)
  );

  return (mod.constraints || [])
    .map((constraint) => {
      const fields = (constraint.fields || []).filter((fieldName) => fieldNames.has(fieldName));

      if (fields.length === 0) {
        return null;
      }

      if (constraint.type === "exactlyOneOf") {
        if (fields.length === 1) {
          return `${fields[0]} IS NOT NULL`;
        }

        return `((${fields.map((field) => `(${field} IS NOT NULL)::int`).join(" + ")}) = 1)`;
      }

      if (constraint.type === "atLeastOneOf") {
        if (fields.length === 1) {
          return `${fields[0]} IS NOT NULL`;
        }

        return `(${fields.map((field) => `${field} IS NOT NULL`).join(" OR ")})`;
      }

      return null;
    })
    .filter(Boolean);
}

function buildSafeTableChecks(mod) {
  const fieldNames = new Set(
    (mod.fields || [])
      .filter((field) => !field.virtual)
      .map((field) => field.name)
  );

  const optionalColumns = [
    "product_id",
    "service_id",
    "order_id",
    "cart_id",
    "customer_id",
    "payment_id",
    "sale_id"
  ];

  const staticChecks = (mod.tableChecks || []).filter((check) => {
    const text = String(check);

    return optionalColumns.every((column) => {
      return !text.includes(column) || fieldNames.has(column);
    });
  });

  return [...staticChecks, ...buildConstraintChecks(mod)];
}

function buildRelationConstraintSql(mod, field) {
  if (!field.references || field.virtual) return "";

  const column = field.references.column || "id";
  const constraintName = `${mod.tableName}_${field.name}_fkey`;
  const onDelete = field.references.onDelete ? ` ON DELETE ${field.references.onDelete}` : "";

  return [
    `ALTER TABLE IF EXISTS ${mod.tableName} DROP CONSTRAINT IF EXISTS ${constraintName};`,
    `ALTER TABLE IF EXISTS ${mod.tableName} ADD CONSTRAINT ${constraintName} FOREIGN KEY (${field.name}) REFERENCES ${field.references.table}(${column})${onDelete};`
  ].join("\n");
}

function buildCrudSql(mod) {
  if (mod.schemaManaged) return "";

  const safeChecks = buildSafeTableChecks(mod);

  const columns = [
    "  " + (mod.idSql || "id BIGSERIAL PRIMARY KEY"),
    ...mod.fields.map(buildColumnSql).filter(Boolean),
    "  created_by UUID REFERENCES users(id) ON DELETE SET NULL",
    "  created_at TIMESTAMPTZ NOT NULL DEFAULT now()",
    "  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()",
    ...safeChecks.map((check) => "  CHECK (" + check + ")")
  ];

  const patchColumns = [
    ...mod.fields.map((field) => buildAddColumnSql(mod, field)).filter(Boolean),
    `ALTER TABLE IF EXISTS ${mod.tableName} ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES users(id) ON DELETE SET NULL;`,
    `ALTER TABLE IF EXISTS ${mod.tableName} ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT now();`,
    `ALTER TABLE IF EXISTS ${mod.tableName} ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();`
  ].join("\n");

  const relationIndexes = mod.fields
    .filter((field) => field.type === "relation" && !field.virtual)
    .map((field) => `CREATE INDEX IF NOT EXISTS idx_${mod.tableName}_${field.name} ON ${mod.tableName}(${field.name});`)
    .join("\n");

  const relationConstraints = mod.fields
    .map((field) => buildRelationConstraintSql(mod, field))
    .filter(Boolean)
    .join("\n");

  return `
CREATE TABLE IF NOT EXISTS ${mod.tableName} (
${columns.join(",\n")}
);

${patchColumns}

${relationConstraints}

DROP TRIGGER IF EXISTS trg_${mod.tableName}_updated_at ON ${mod.tableName};

CREATE TRIGGER trg_${mod.tableName}_updated_at
BEFORE UPDATE ON ${mod.tableName}
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

CREATE INDEX IF NOT EXISTS idx_${mod.tableName}_created_at ON ${mod.tableName}(created_at);
${relationIndexes}
`;
}
function buildViewsSql(crudModules) {
  const installed = getInstalledKeys(crudModules);
  const views = [];

  if (installed.has("carts")) {
    const hasCartItems = installed.has("cart_items");

    views.push(`
CREATE OR REPLACE VIEW v_cart_summary AS
SELECT
  c.id,
  c.customer_id,
  c.status,
  ${hasCartItems ? "COALESCE(ci.item_count, 0)::integer" : "0::integer"} AS item_count,
  ${hasCartItems ? "COALESCE(ci.total_net, 0)::integer" : "0::integer"} AS total_net,
  c.created_by,
  c.created_at,
  c.updated_at
FROM carts c
${hasCartItems ? `LEFT JOIN (
  SELECT
    cart_id,
    COUNT(*)::integer AS item_count,
    COALESCE(SUM(line_total_net), 0)::integer AS total_net
  FROM cart_items
  GROUP BY cart_id
) ci ON ci.cart_id = c.id` : ""};
`);
  }

  if (installed.has("orders")) {
    const hasOrderItems = installed.has("order_items");
    const hasPayments = installed.has("payments");

    views.push(`
CREATE OR REPLACE VIEW v_order_summary AS
SELECT
  o.id,
  o.cart_id,
  o.customer_id,
  o.status,
  o.notes,
  ${hasOrderItems ? "COALESCE(oi.item_count, 0)::integer" : "0::integer"} AS item_count,
  ${hasOrderItems ? "COALESCE(oi.subtotal_net, 0)::integer" : "0::integer"} AS subtotal_net,
  ${hasPayments ? "COALESCE(p.paid_total, 0)::integer" : "0::integer"} AS paid_total,
  (${hasOrderItems ? "COALESCE(oi.subtotal_net, 0)" : "0"} - ${hasPayments ? "COALESCE(p.paid_total, 0)" : "0"})::integer AS balance_due,
  o.created_by,
  o.created_at,
  o.updated_at
FROM orders o
${hasOrderItems ? `LEFT JOIN (
  SELECT
    order_id,
    COUNT(*)::integer AS item_count,
    COALESCE(SUM(line_total_net), 0)::integer AS subtotal_net
  FROM order_items
  GROUP BY order_id
) oi ON oi.order_id = o.id` : ""}
${hasPayments ? `LEFT JOIN (
  SELECT
    order_id,
    COALESCE(SUM(CASE WHEN status = 'pagado' THEN amount ELSE 0 END), 0)::integer AS paid_total
  FROM payments
  GROUP BY order_id
) p ON p.order_id = o.id` : ""};
`);
  }

  return views.join("\n\n");
}

function buildBusinessRulesSql(crudModules) {
  const installed = getInstalledKeys(crudModules);
  const sql = [];

  if (installed.has("cart_items")) {
    if (installed.has("products")) {
      sql.push(`
CREATE UNIQUE INDEX IF NOT EXISTS uq_cart_items_cart_product
ON cart_items(cart_id, product_id)
WHERE product_id IS NOT NULL;
`);
    }

    if (installed.has("services")) {
      sql.push(`
CREATE UNIQUE INDEX IF NOT EXISTS uq_cart_items_cart_service
ON cart_items(cart_id, service_id)
WHERE service_id IS NOT NULL;
`);
    }
  }

  if (installed.has("cart_items") && installed.has("carts") && installed.has("products")) {
    sql.push(`
CREATE OR REPLACE FUNCTION sync_open_cart_items_product_price()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.price_net IS DISTINCT FROM OLD.price_net THEN
    UPDATE cart_items ci
    SET
      unit_price_net_snapshot = NEW.price_net,
      updated_at = now()
    FROM carts c
    WHERE c.id = ci.cart_id
      AND c.status = 'abierto'
      AND ci.product_id = NEW.id;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_sync_open_cart_items_product_price ON products;

CREATE TRIGGER trg_sync_open_cart_items_product_price
AFTER UPDATE OF price_net ON products
FOR EACH ROW
EXECUTE FUNCTION sync_open_cart_items_product_price();
`);
  }

  if (installed.has("cart_items") && installed.has("carts") && installed.has("services")) {
    sql.push(`
CREATE OR REPLACE FUNCTION sync_open_cart_items_service_price()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.base_price_net IS DISTINCT FROM OLD.base_price_net THEN
    UPDATE cart_items ci
    SET
      unit_price_net_snapshot = NEW.base_price_net,
      updated_at = now()
    FROM carts c
    WHERE c.id = ci.cart_id
      AND c.status = 'abierto'
      AND ci.service_id = NEW.id;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_sync_open_cart_items_service_price ON services;

CREATE TRIGGER trg_sync_open_cart_items_service_price
AFTER UPDATE OF base_price_net ON services
FOR EACH ROW
EXECUTE FUNCTION sync_open_cart_items_service_price();
`);
  }

  return sql.join("\n\n");
}

function buildSchemaSql(crudModules) {
  const schemaModules = getSchemaModules(crudModules);

  const baseSql = fileText(function () {/*
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL,
  email_normalized VARCHAR(160) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role VARCHAR(30) NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  status VARCHAR(30) NOT NULL DEFAULT 'activo' CHECK (status IN ('activo', 'inactivo')),
  failed_login_count INTEGER NOT NULL DEFAULT 0,
  locked_until TIMESTAMPTZ,
  last_login_at TIMESTAMPTZ,
  password_changed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  is_seed_admin BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE IF EXISTS users ADD COLUMN IF NOT EXISTS name VARCHAR(120) NOT NULL DEFAULT 'Usuario';
ALTER TABLE IF EXISTS users ADD COLUMN IF NOT EXISTS email VARCHAR(160);
ALTER TABLE IF EXISTS users ADD COLUMN IF NOT EXISTS email_normalized VARCHAR(160);
ALTER TABLE IF EXISTS users ADD COLUMN IF NOT EXISTS password_hash TEXT;
ALTER TABLE IF EXISTS users ADD COLUMN IF NOT EXISTS role VARCHAR(30) NOT NULL DEFAULT 'user';
ALTER TABLE IF EXISTS users ADD COLUMN IF NOT EXISTS status VARCHAR(30) NOT NULL DEFAULT 'activo';
ALTER TABLE IF EXISTS users ADD COLUMN IF NOT EXISTS failed_login_count INTEGER NOT NULL DEFAULT 0;
ALTER TABLE IF EXISTS users ADD COLUMN IF NOT EXISTS locked_until TIMESTAMPTZ;
ALTER TABLE IF EXISTS users ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMPTZ;
ALTER TABLE IF EXISTS users ADD COLUMN IF NOT EXISTS password_changed_at TIMESTAMPTZ NOT NULL DEFAULT now();
ALTER TABLE IF EXISTS users ADD COLUMN IF NOT EXISTS is_seed_admin BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE IF EXISTS users ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT now();
ALTER TABLE IF EXISTS users ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

DROP TRIGGER IF EXISTS trg_users_updated_at ON users;

CREATE TRIGGER trg_users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

CREATE TABLE IF NOT EXISTS auth_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  user_agent TEXT,
  ip_address INET,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS logs (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  action VARCHAR(120) NOT NULL,
  entity VARCHAR(120),
  entity_id TEXT,
  relations JSONB NOT NULL DEFAULT '{}'::jsonb,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE IF EXISTS logs ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE IF EXISTS logs ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE IF EXISTS logs ADD COLUMN IF NOT EXISTS action VARCHAR(120) NOT NULL DEFAULT 'system.patch';
ALTER TABLE IF EXISTS logs ADD COLUMN IF NOT EXISTS entity VARCHAR(120);
ALTER TABLE IF EXISTS logs ADD COLUMN IF NOT EXISTS entity_id TEXT;
ALTER TABLE IF EXISTS logs ADD COLUMN IF NOT EXISTS relations JSONB NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE IF EXISTS logs ADD COLUMN IF NOT EXISTS metadata JSONB NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE IF EXISTS logs ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT now();
ALTER TABLE IF EXISTS logs ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

DROP TRIGGER IF EXISTS trg_logs_updated_at ON logs;

CREATE TRIGGER trg_logs_updated_at
BEFORE UPDATE ON logs
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email_normalized_unique ON users(email_normalized);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_status ON users(status);
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON auth_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON auth_sessions(expires_at);
CREATE INDEX IF NOT EXISTS idx_logs_user_id ON logs(user_id);
CREATE INDEX IF NOT EXISTS idx_logs_action ON logs(action);
CREATE INDEX IF NOT EXISTS idx_logs_entity ON logs(entity);
CREATE INDEX IF NOT EXISTS idx_logs_created_at ON logs(created_at);
*/});

  return [
    baseSql,
    ...schemaModules.map(buildCrudSql).filter(Boolean),
    buildViewsSql(crudModules),
    buildBusinessRulesSql(crudModules)
  ].filter(Boolean).join("\n\n");
}

function buildCrudModulesJs(crudModules) {
  return "const crudModules = " + JSON.stringify(crudModules, null, 2) + ";\n\nmodule.exports = { crudModules };\n";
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
        routePath: "/api" + mod.routePath,
        labelField: mod.labelField || "id",
        allowCreate: mod.allowCreate !== false,
        allowUpdate: mod.allowUpdate !== false,
        allowDelete: mod.allowDelete !== false,
        hideCreatedBy: Boolean(mod.hideCreatedBy),
        actions: mod.actions || [],
        fields: mod.fields.map((field) => {
          const relation = field.relation
            ? {
                ...field.relation,
                routePath: "/api" + OPTIONAL_CRUD_MODULES[field.relation.moduleKey].routePath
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
      params: [{ name: "id", type: "number", required: true }]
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
      params: [{ name: "id", type: "number", required: true }],
      body: (mod.fields || []).filter((field) => !field.readonly && !field.virtual && field.editable !== false).map(docsField)
    });
  }

  if (mod.allowDelete !== false) {
    endpoints.push({
      method: "DELETE",
      path: basePath + "/:id",
      summary: "Eliminar " + mod.label,
      auth: true,
      params: [{ name: "id", type: "number", required: true }]
    });
  }

  if (Array.isArray(mod.actions)) {
    for (const action of mod.actions) {
      endpoints.push({
        method: action.method || "POST",
        path: basePath + "/:id/" + action.routeSuffix,
        summary: action.label,
        auth: true,
        params: [{ name: "id", type: "number", required: true }]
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
      tableName: mod.tableName || null,
      routePath: "/api" + mod.routePath,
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
          return "<li><code>" + field.name + "</code> · " + field.type + (flags ? " · " + flags : "") + "</li>";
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

function generatedAdminModulesTestJs() {
  return fileText(function () {/*
require("dotenv").config();

const request = require("supertest");
const { app } = require("../src/app");
const { pool } = require("../src/config/db");
const { env } = require("../src/config/env");
const { crudModules } = require("../src/modules/crudModules");
const docs = require("../public/docs.json");

const enabledModules = crudModules.filter((mod) => !mod.special);
const enabledKeys = new Set(enabledModules.map((mod) => mod.key));
const moduleByKey = new Map(enabledModules.map((mod) => [mod.key, mod]));
const created = {};

let adminToken = "";
let adminId = "";

const suffix = Date.now().toString(36);

function hasModule(key) {
  return enabledKeys.has(key);
}

function auth(req) {
  return req.set("Authorization", `Bearer ${adminToken}`);
}

function api(method, path, body) {
  const req = auth(request(app)[method](path));

  if (body !== undefined) {
    req.send(body);
  }

  return req;
}

function uniqueEmail(prefix) {
  return `${prefix}.${suffix}@test.local`;
}

function expectStatusIn(response, statuses) {
  expect(statuses).toContain(response.statusCode);
}

async function createThroughApi(key, payload) {
  const mod = moduleByKey.get(key);
  const response = await api("post", "/api" + mod.routePath, payload);

  expect(response.statusCode).toBe(201);
  expect(response.body.data).toBeDefined();

  created[key] = response.body.data;
  return created[key];
}

async function ensureRecord(key) {
  if (created[key]) return created[key];
  if (!hasModule(key)) throw new Error(`Modulo no exportado: ${key}`);

  if (key === "customers") {
    return createThroughApi("customers", {
      name: `Cliente ${suffix}`,
      email: uniqueEmail("cliente"),
      phone: "123456789",
      status: "activo"
    });
  }

  if (key === "products") {
    return createThroughApi("products", {
      name: `Producto ${suffix}`,
      description: "Producto de prueba",
      price_net: 1500,
      stock: 10,
      status: "activo"
    });
  }

  if (key === "services") {
    return createThroughApi("services", {
      name: `Servicio ${suffix}`,
      description: "Servicio de prueba",
      base_price_net: 2000,
      status: "activo"
    });
  }

  if (key === "carts") {
    const customer = hasModule("customers") ? await ensureRecord("customers") : null;

    return createThroughApi("carts", {
      customer_id: customer ? customer.id : null,
      status: "abierto"
    });
  }

  if (key === "cart_items") {
    const cart = await ensureRecord("carts");
    const payload = {
      cart_id: cart.id,
      description: "Item de prueba",
      quantity: 1
    };

    if (hasModule("products")) {
      payload.product_id = (await ensureRecord("products")).id;
    } else if (hasModule("services")) {
      payload.service_id = (await ensureRecord("services")).id;
    }

    return createThroughApi("cart_items", payload);
  }

  if (key === "orders") {
    if (!hasModule("cart_items")) {
      throw new Error("No se puede crear una orden de prueba sin cart_items exportado.");
    }

    const cart = await ensureRecord("carts");
    await ensureRecord("cart_items");

    const response = await api("post", `/api/carts/${cart.id}/convert-to-order`, {});

    expect(response.statusCode).toBe(200);
    expect(response.body.data.order).toBeDefined();

    created.orders = response.body.data.order;
    return created.orders;
  }

  if (key === "order_items") {
    const order = await ensureRecord("orders");
    const response = await api("get", "/api/order-items");

    expect(response.statusCode).toBe(200);

    const item = (response.body.data || []).find((row) => String(row.order_id) === String(order.id));
    expect(item).toBeDefined();

    created.order_items = item;
    return created.order_items;
  }

  if (key === "payments") {
    const order = await ensureRecord("orders");

    return createThroughApi("payments", {
      order_id: order.id,
      reference: "",
      amount: 1000,
      method: "transferencia",
      status: "pagado",
      paid_at: "2026-05-12"
    });
  }

  if (key === "sales") {
    const payment = await ensureRecord("payments");

    return createThroughApi("sales", {
      payment_id: payment.id,
      document_type: "boleta",
      folio_number: `VENTA-${suffix}`,
      status: "emitida",
      issued_at: "2026-05-12",
      notes: "Venta de prueba"
    });
  }

  if (key === "purchases") {
    return createThroughApi("purchases", {
      document_type: "compra_informal",
      supplier_name: "Proveedor test",
      folio_number: `COMPRA-${suffix}`,
      description: "Compra de prueba",
      amount: 1200,
      purchased_at: "2026-05-12",
      payment_method: "transferencia",
      notes: "Compra generada por test"
    });
  }

  if (key === "expenses") {
    return createThroughApi("expenses", {
      expense_type: "gasto_informal_negocio",
      description: "Gasto de prueba",
      recipient_name: "Receptor test",
      amount: 900,
      spent_at: "2026-05-12",
      payment_method: "efectivo",
      notes: "Gasto generado por test"
    });
  }

  if (key === "images") {
    const payload = {
      title: `Imagen ${suffix}`,
      url: "https://example.com/image.png",
      alt_text: "Imagen de prueba",
      sort_order: 0,
      status: "activo"
    };

    if (hasModule("products")) {
      payload.product_id = (await ensureRecord("products")).id;
    } else if (hasModule("services")) {
      payload.service_id = (await ensureRecord("services")).id;
    }

    return createThroughApi("images", payload);
  }

  if (key === "documents") {
    return createThroughApi("documents", {
      customer_id: (await ensureRecord("customers")).id,
      title: `Documento ${suffix}`,
      document_type: "archivo",
      url: "https://example.com/document.pdf",
      status: "activo"
    });
  }

  if (key === "tasks") {
    return createThroughApi("tasks", {
      title: `Tarea ${suffix}`,
      description: "Tarea generada por test",
      customer_id: (await ensureRecord("customers")).id,
      priority: "normal",
      status: "pendiente"
    });
  }

  throw new Error(`Falta factory de test para modulo: ${key}`);
}

function moduleHasCreateValidation(mod) {
  const hasRequiredFields = (mod.fields || []).some((field) => {
    return field.required && !field.readonly && field.createable !== false && !field.virtual;
  });

  return hasRequiredFields || Array.isArray(mod.constraints) && mod.constraints.length > 0;
}

function patchPayloadFor(key) {
  if (key === "customers") return { name: `Cliente editado ${suffix}` };
  if (key === "products") return { stock: 11 };
  if (key === "services") return { base_price_net: 2100 };
  if (key === "carts") return { status: "abandonado" };
  if (key === "sales") return { status: "pagada" };
  if (key === "purchases") return { notes: "Compra editada por test" };
  if (key === "expenses") return { notes: "Gasto editado por test" };
  if (key === "images") return { title: `Imagen editada ${suffix}` };
  if (key === "documents") return { title: `Documento editado ${suffix}` };
  if (key === "tasks") return { status: "realizada" };

  return { status: "activo" };
}

beforeAll(async () => {
  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: env.ADMIN_EMAIL,
      password: env.ADMIN_PASSWORD
    });

  expect(response.statusCode).toBe(200);
  expect(response.body.token).toBeDefined();
  expect(response.body.user.id).toBeDefined();

  adminToken = response.body.token;
  adminId = response.body.user.id;
});

afterAll(async () => {
  await pool.end();
});

describe("Autenticacion y administracion", () => {
  test("rechaza login sin credenciales", async () => {
    const response = await request(app).post("/api/auth/login").send({});
    expect(response.statusCode).toBe(400);
  });

  test("permite consultar sesion con Bearer token", async () => {
    const response = await api("get", "/api/auth/me");
    expect(response.statusCode).toBe(200);
    expect(response.body.user.id).toBe(adminId);
  });

  test("no permite crear usuario en blanco", async () => {
    const response = await api("post", "/api/users", {});
    expect(response.statusCode).toBe(400);
  });

  test("no permite crear usuario sin nombre", async () => {
    const response = await api("post", "/api/users", {
      email: uniqueEmail("sin-nombre"),
      password: "admin1234"
    });
    expect(response.statusCode).toBe(400);
  });

  test("no permite crear usuario sin correo", async () => {
    const response = await api("post", "/api/users", {
      name: "Usuario sin correo",
      password: "admin1234"
    });
    expect(response.statusCode).toBe(400);
  });

  test("no permite crear usuario sin password", async () => {
    const response = await api("post", "/api/users", {
      name: "Usuario sin password",
      email: uniqueEmail("sin-password")
    });
    expect(response.statusCode).toBe(400);
  });

  test("no permite doble password inconsistente al crear usuario", async () => {
    const response = await api("post", "/api/users", {
      name: "Usuario password doble",
      email: uniqueEmail("password-doble"),
      password: "admin1234",
      password2: "otra1234"
    });
    expect(response.statusCode).toBe(400);
  });

  test("permite editar el usuario admin", async () => {
    const response = await api("put", `/api/users/${adminId}`, {
      name: "Admin Editado"
    });

    expect(response.statusCode).toBe(200);
    expect(response.body.data.name).toBe("Admin Editado");
  });

  test("no permite guardar password vacia al editar", async () => {
    const response = await api("put", `/api/users/${adminId}`, {
      password: ""
    });

    expect(response.statusCode).toBe(400);
  });

  test("no permite borrar el usuario autenticado", async () => {
    const response = await api("delete", `/api/users/${adminId}`);
    expect(response.statusCode).toBe(409);
  });
});

describe("Modulos exportados", () => {
  test("health responde correctamente", async () => {
    const response = await request(app).get("/api/health");
    expect(response.statusCode).toBe(200);
    expect(response.body.ok).toBe(true);
  });

  for (const mod of enabledModules) {
    describe(`${mod.label} (${mod.key})`, () => {
      test("rechaza listado sin autenticacion", async () => {
        const response = await request(app).get("/api" + mod.routePath);
        expect(response.statusCode).toBe(401);
      });

      test("permite listado autenticado", async () => {
        const response = await api("get", "/api" + mod.routePath);
        expect(response.statusCode).toBe(200);
        expect(Array.isArray(response.body.data)).toBe(true);
      });

      if (mod.allowCreate === false) {
        test("no permite creacion manual", async () => {
          const response = await api("post", "/api" + mod.routePath, {});
          expect(response.statusCode).toBe(405);
        });
      } else {
        if (moduleHasCreateValidation(mod)) {
          test("rechaza creacion vacia cuando hay campos requeridos", async () => {
            const response = await api("post", "/api" + mod.routePath, {});
            expect(response.statusCode).toBe(400);
          });
        }

        test("permite crear con payload minimo valido", async () => {
          const item = await ensureRecord(mod.key);
          expect(item.id).toBeDefined();
        });
      }

      if (mod.allowUpdate === false) {
        test("no permite edicion", async () => {
          let item = null;

          if (mod.allowCreate !== false) {
            item = await ensureRecord(mod.key);
          } else if (mod.key === "order_items") {
            item = await ensureRecord("order_items");
          }

          if (!item) return;

          const response = await api("put", "/api" + mod.routePath + "/" + item.id, patchPayloadFor(mod.key));
          expect(response.statusCode).toBe(405);
        });
      } else if (mod.allowCreate !== false) {
        test("permite edicion minima", async () => {
          const item = await ensureRecord(mod.key);
          const response = await api("put", "/api" + mod.routePath + "/" + item.id, patchPayloadFor(mod.key));

          expectStatusIn(response, [200, 400, 409]);
        });
      }
    });
  }
});

describe("Reglas financieras", () => {
  test("la documentacion de pagos no expone endpoint PUT", () => {
    if (!hasModule("payments")) return;

    const payments = moduleByKey.get("payments");
    const putEndpoint = docs.endpoints.find((endpoint) => {
      return endpoint.method === "PUT" && endpoint.path.startsWith("/api/payments");
    });

    expect(payments.allowUpdate).toBe(false);
    expect(putEndpoint).toBeUndefined();
  });

  test("pagos exigen monto mayor a cero y fecha de pago", async () => {
    if (!hasModule("payments")) return;

    const order = await ensureRecord("orders");
    const response = await api("post", "/api/payments", {
      order_id: order.id,
      amount: 0,
      paid_at: ""
    });

    expect(response.statusCode).toBe(400);
  });

  test("no permite eliminar pago asociado a venta", async () => {
    if (!hasModule("payments") || !hasModule("sales")) return;

    const payment = await ensureRecord("payments");
    await ensureRecord("sales");

    const response = await api("delete", `/api/payments/${payment.id}`);
    expect(response.statusCode).toBe(409);
  });

  test("clientes exigen email y telefono cuando el modulo esta exportado", async () => {
    if (!hasModule("customers")) return;

    const invalid = await api("post", "/api/customers", {
      name: `Cliente incompleto ${suffix}`
    });
    expect(invalid.statusCode).toBe(400);

    const valid = await api("post", "/api/customers", {
      name: `Cliente completo ${suffix}`,
      email: uniqueEmail("cliente-completo"),
      phone: "123456789"
    });
    expect(valid.statusCode).toBe(201);
  });
});
*/});
}

function buildBackendPackageJson(projectName, includeTests) {
  const scripts = {
    dev: "nodemon src/server.js",
    start: "node src/server.js",
    setup: "node scripts/setup.js",
    "seed:admin": "node scripts/seed-admin.js",
    "kill:db": "node scripts/kill-db.js"
  };

  const devDependencies = {
    nodemon: "^3.1.9"
  };

  const packageJson = {
    name: projectName,
    version: "1.0.0",
    private: true,
    main: "src/server.js",
    scripts,
    dependencies: {
      argon2: "^0.41.1",
      "cookie-parser": "^1.4.7",
      cors: "^2.8.5",
      dotenv: "^16.4.7",
      express: "^4.21.2",
      "express-rate-limit": "^7.4.1",
      helmet: "^8.0.0",
      pg: "^8.13.1"
    },
    devDependencies
  };

  if (includeTests) {
    scripts.test = "npm run setup && jest --runInBand --detectOpenHandles";
    scripts["test:only"] = "jest --runInBand";
    devDependencies.jest = "^29.7.0";
    devDependencies.supertest = "^7.0.0";
    packageJson.jest = {
      testEnvironment: "node"
    };
  }

  return JSON.stringify(packageJson, null, 2);
}

function buildBackendReadme(projectName, admin, includeTests) {
  const testsSection = includeTests
    ? `
## Tests

npm test

El comando ejecuta \`npm run setup\` y luego Jest con Supertest contra \`src/app.js\`, usando las credenciales \`ADMIN_EMAIL\` y \`ADMIN_PASSWORD\` del \`.env\`.
`
    : "";

  return fileText(function () {/*
# __PROJECT_NAME__

Backend modular generado con Express, PostgreSQL, Argon2id, cookie httpOnly, sesiones en DB, logs, imagenes, documentos y vista por cliente.

## Instalacion

npm install
npm run setup
npm run dev
__TESTS_SECTION__
Abrir:

http://localhost:4000

Documentacion:

http://localhost:4000/docs
http://localhost:4000/docs.json

Credenciales:

__ADMIN_EMAIL__
__ADMIN_PASSWORD__

## Reinstalar o agregar modulos

Si generas nuevamente el backend apuntando a la misma base de datos, ejecuta:

npm run setup

El setup no falla si la base ya existe. Se conecta, aplica schema y agrega tablas/columnas faltantes.

## Eliminar base de datos local

npm run kill:db

Esto elimina completamente la base definida en PGDATABASE. Usar solo en desarrollo.
*/}, {
    PROJECT_NAME: projectName,
    TESTS_SECTION: testsSection,
    ADMIN_EMAIL: admin.email,
    ADMIN_PASSWORD: admin.password
  });
}

function backendFiles(projectName, postgresConfig, adminConfig, selectedModuleKeys, includeUsersCrud, includeTests = true) {
  const dbName = toDatabaseName(projectName);
  const pg = normalizePostgresConfig(postgresConfig);
  const admin = normalizeAdminConfig(adminConfig);
  const crudModules = getSelectedCrudModules(selectedModuleKeys, includeUsersCrud);
  const docsJson = buildDocsJson(projectName, crudModules);

  const files = {
    "package.json": buildBackendPackageJson(projectName, includeTests),

    ".env": fileText(function () {/*
NODE_ENV=development
PORT=4000

PGHOST=__PG_HOST__
PGPORT=__PG_PORT__
PGUSER=__PG_USER__
PGPASSWORD=__PG_PASSWORD__
PGDATABASE=__PG_DATABASE__
DB_MAINTENANCE_DATABASE=postgres

CORS_ORIGIN=http://localhost:4000
COOKIE_NAME=app_session
SESSION_DAYS=7

PASSWORD_MIN_LENGTH=8
ARGON2_MEMORY_COST=19456
ARGON2_TIME_COST=2
ARGON2_PARALLELISM=1

ADMIN_EMAIL=__ADMIN_EMAIL__
ADMIN_PASSWORD=__ADMIN_PASSWORD__
*/},{
  PG_HOST: escapeEnvValue(pg.host),
  PG_PORT: escapeEnvValue(pg.port),
  PG_USER: escapeEnvValue(pg.user),
  PG_PASSWORD: escapeEnvValue(pg.password),
  PG_DATABASE: escapeEnvValue(dbName),
  ADMIN_EMAIL: escapeEnvValue(admin.email),
  ADMIN_PASSWORD: escapeEnvValue(admin.password)
}),

    "README.md": buildBackendReadme(projectName, admin, includeTests),

    "sql/schema.sql": buildSchemaSql(crudModules),

    "scripts/setup.js": fileText(function () {/*
require("dotenv").config();

const fs = require("fs/promises");
const path = require("path");
const argon2 = require("argon2");
const { Client } = require("pg");

function getRequiredEnv(name) {
  const value = process.env[name];

  if (!value) {
    throw new Error(name + "_REQUIRED");
  }

  return value;
}

function getPgConfig(database) {
  return {
    host: process.env.PGHOST || "localhost",
    port: Number(process.env.PGPORT || 5432),
    user: getRequiredEnv("PGUSER"),
    password: getRequiredEnv("PGPASSWORD"),
    database
  };
}

function quoteIdentifier(value) {
  return '"' + String(value).replace(/"/g, '""') + '"';
}

function assertDatabaseName(value) {
  if (!/^[a-zA-Z_][a-zA-Z0-9_]{0,62}$/.test(value)) {
    throw new Error("INVALID_DATABASE_NAME: " + value);
  }
}

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

async function ensureDatabase() {
  const dbName = getRequiredEnv("PGDATABASE");
  const maintenanceDb = process.env.DB_MAINTENANCE_DATABASE || "postgres";

  assertDatabaseName(dbName);

  const client = new Client(getPgConfig(maintenanceDb));
  await client.connect();

  try {
    const exists = await client.query("SELECT 1 FROM pg_database WHERE datname = $1", [dbName]);

    if (exists.rowCount === 0) {
      await client.query("CREATE DATABASE " + quoteIdentifier(dbName));
      console.log("Database created: " + dbName);
    } else {
      console.log("Database already exists, patching schema: " + dbName);
    }
  } finally {
    await client.end();
  }
}

async function applySchema() {
  const dbName = getRequiredEnv("PGDATABASE");
  const schemaPath = path.resolve(process.cwd(), "sql", "schema.sql");
  const sql = await fs.readFile(schemaPath, "utf8");

  const client = new Client(getPgConfig(dbName));
  await client.connect();

  try {
    await client.query(sql);
    console.log("Schema applied or patched.");
  } finally {
    await client.end();
  }
}

async function seedAdmin() {
  const dbName = getRequiredEnv("PGDATABASE");
  const email = normalizeEmail(process.env.ADMIN_EMAIL || "admin@admin.com");
  const password = process.env.ADMIN_PASSWORD || "admin1234";

  const passwordHash = await argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: Number(process.env.ARGON2_MEMORY_COST || 19456),
    timeCost: Number(process.env.ARGON2_TIME_COST || 2),
    parallelism: Number(process.env.ARGON2_PARALLELISM || 1)
  });

  const client = new Client(getPgConfig(dbName));
  await client.connect();

  try {
    const result = await client.query(
      `INSERT INTO users (name, email, email_normalized, password_hash, role, status, is_seed_admin)
       VALUES ($1, $2, $3, $4, 'admin', 'activo', true)
       ON CONFLICT (email_normalized) DO NOTHING
       RETURNING id`,
      ["Admin", email, email, passwordHash]
    );

    await client.query(
      `INSERT INTO logs (user_id, created_by, action, entity, entity_id, relations, metadata)
       VALUES (NULL, NULL, 'setup.seed_admin', 'users', NULL, '{}'::jsonb, $1::jsonb)`,
      [JSON.stringify({ email, inserted: result.rowCount === 1 })]
    );

    console.log(result.rowCount === 1 ? "Admin created: " + email : "Admin already exists: " + email);
  } finally {
    await client.end();
  }
}

async function main() {
  console.log("Running setup...");
  await ensureDatabase();
  await applySchema();
  await seedAdmin();
  console.log("Setup completed.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
*/}),

    "scripts/seed-admin.js": fileText(function () {/*
require("dotenv").config();

const argon2 = require("argon2");
const { Client } = require("pg");

function getRequiredEnv(name) {
  const value = process.env[name];

  if (!value) {
    throw new Error(name + "_REQUIRED");
  }

  return value;
}

function getPgConfig() {
  return {
    host: process.env.PGHOST || "localhost",
    port: Number(process.env.PGPORT || 5432),
    user: getRequiredEnv("PGUSER"),
    password: getRequiredEnv("PGPASSWORD"),
    database: getRequiredEnv("PGDATABASE")
  };
}

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

async function main() {
  const email = normalizeEmail(process.env.ADMIN_EMAIL || "admin@admin.com");
  const password = process.env.ADMIN_PASSWORD || "admin1234";

  const passwordHash = await argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: Number(process.env.ARGON2_MEMORY_COST || 19456),
    timeCost: Number(process.env.ARGON2_TIME_COST || 2),
    parallelism: Number(process.env.ARGON2_PARALLELISM || 1)
  });

  const client = new Client(getPgConfig());
  await client.connect();

  try {
    const result = await client.query(
      `INSERT INTO users (name, email, email_normalized, password_hash, role, status, is_seed_admin)
       VALUES ($1, $2, $3, $4, 'admin', 'activo', true)
       ON CONFLICT (email_normalized) DO NOTHING
       RETURNING id`,
      ["Admin", email, email, passwordHash]
    );

    console.log(result.rowCount === 1 ? "Admin created: " + email : "Admin already exists: " + email);
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
*/}),

    "scripts/kill-db.js": fileText(function () {/*
require("dotenv").config();

const { Client } = require("pg");

function getRequiredEnv(name) {
  const value = process.env[name];

  if (!value) {
    throw new Error(name + "_REQUIRED");
  }

  return value;
}

function quoteIdentifier(value) {
  return '"' + String(value).replace(/"/g, '""') + '"';
}

function assertDatabaseName(value) {
  if (!/^[a-zA-Z_][a-zA-Z0-9_]{0,62}$/.test(value)) {
    throw new Error("INVALID_DATABASE_NAME: " + value);
  }

  if (["postgres", "template0", "template1"].includes(value)) {
    throw new Error("REFUSING_TO_DROP_SYSTEM_DATABASE: " + value);
  }
}

function getPgConfig(database) {
  return {
    host: process.env.PGHOST || "localhost",
    port: Number(process.env.PGPORT || 5432),
    user: getRequiredEnv("PGUSER"),
    password: getRequiredEnv("PGPASSWORD"),
    database
  };
}

async function main() {
  const dbName = getRequiredEnv("PGDATABASE");
  const maintenanceDb = process.env.DB_MAINTENANCE_DATABASE || "postgres";

  assertDatabaseName(dbName);

  const client = new Client(getPgConfig(maintenanceDb));
  await client.connect();

  try {
    await client.query(
      `SELECT pg_terminate_backend(pid)
       FROM pg_stat_activity
       WHERE datname = $1
         AND pid <> pg_backend_pid()`,
      [dbName]
    );

    await client.query("DROP DATABASE IF EXISTS " + quoteIdentifier(dbName));
    console.log("Database dropped: " + dbName);
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
*/}),

    "src/server.js": fileText(function () {/*
const { app } = require("./app");
const { env } = require("./config/env");
const { pool } = require("./config/db");

const server = app.listen(env.PORT, () => {
  console.log("API running on http://localhost:" + env.PORT);
});

async function shutdown(signal) {
  console.log("Received " + signal + ". Closing server.");

  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
*/}),

    "src/app.js": fileText(function () {/*
const express = require("express");
const path = require("path");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");
const { env } = require("./config/env");
const routes = require("./routes");
const { requestLogger } = require("./middlewares/logger.middleware");
const { notFoundHandler, errorHandler } = require("./middlewares/error.middleware");

const app = express();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    ok: false,
    error: {
      message: "DEMASIADOS_INTENTOS"
    }
  }
});

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use(requestLogger);

app.use("/api/auth/login", loginLimiter);
app.use("/api", routes);

app.use(express.static(path.join(__dirname, "..", "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "index.html"));
});

app.get("/docs", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "docs.html"));
});

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = { app };
*/}),

    "src/config/env.js": fileText(function () {/*
require("dotenv").config();

function required(name) {
  const value = process.env[name];

  if (!value) {
    throw new Error(name + "_REQUIRED");
  }

  return value;
}

const env = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: Number(process.env.PORT || 4000),

  PGHOST: process.env.PGHOST || "localhost",
  PGPORT: Number(process.env.PGPORT || 5432),
  PGUSER: required("PGUSER"),
  PGPASSWORD: required("PGPASSWORD"),
  PGDATABASE: required("PGDATABASE"),

  CORS_ORIGIN: process.env.CORS_ORIGIN || "http://localhost:4000",
  COOKIE_NAME: process.env.COOKIE_NAME || "app_session",
  SESSION_DAYS: Number(process.env.SESSION_DAYS || 7),

  ADMIN_EMAIL: required("ADMIN_EMAIL"),
  ADMIN_PASSWORD: required("ADMIN_PASSWORD"),

  PASSWORD_MIN_LENGTH: Number(process.env.PASSWORD_MIN_LENGTH || 8),
  ARGON2_MEMORY_COST: Number(process.env.ARGON2_MEMORY_COST || 19456),
  ARGON2_TIME_COST: Number(process.env.ARGON2_TIME_COST || 2),
  ARGON2_PARALLELISM: Number(process.env.ARGON2_PARALLELISM || 1)
};

module.exports = { env };
*/}),

    "src/config/db.js": fileText(function () {/*
const { Pool } = require("pg");
const { env } = require("./env");

const pool = new Pool({
  host: env.PGHOST,
  port: env.PGPORT,
  user: env.PGUSER,
  password: env.PGPASSWORD,
  database: env.PGDATABASE
});

function query(text, params) {
  return pool.query(text, params);
}

module.exports = { pool, query };
*/}),

    "src/modules/crudModules.js": buildCrudModulesJs(crudModules),

    "src/routes/index.js": fileText(function () {/*
const router = require("express").Router();
const { crudModules } = require("../modules/crudModules");
const { createCrudRouter } = require("./crud.routes");

router.use("/health", require("./health.routes"));
router.use("/auth", require("./auth.routes"));
router.use("/admin", require("./admin.routes"));
router.use("/users", require("./users.routes"));
router.use("/client-history", require("./clientHistory.routes"));

for (const mod of crudModules) {
  if (mod.special === "clientHistory") continue;
  if (mod.special === "hiddenUsers") continue;
  router.use(mod.routePath, createCrudRouter(mod));
}

module.exports = router;
*/}),

    "src/routes/clientHistory.routes.js": fileText(function () {/*
const router = require("express").Router();
const controller = require("../controllers/clientHistory.controller");
const { requireAuth, requireRole } = require("../middlewares/auth.middleware");

router.use(requireAuth, requireRole("admin"));

router.get("/:id", controller.getClientHistory);

module.exports = router;
*/}),

    "src/routes/crud.routes.js": fileText(function () {/*
const express = require("express");
const { createCrudController } = require("../controllers/crud.controller");
const { requireAuth, requireRole } = require("../middlewares/auth.middleware");

function createCrudRouter(mod) {
  const router = express.Router();
  const controller = createCrudController(mod);

  router.use(requireAuth, requireRole("admin"));

  if (Array.isArray(mod.actions)) {
    for (const action of mod.actions) {
      if (action.key === "convert_to_order") {
        router.post("/:id/" + action.routeSuffix, controller.convertToOrder);
      }
    }
  }

  router.get("/", controller.list);
  router.post("/", controller.create);
  router.get("/:id", controller.getById);
  router.put("/:id", controller.update);
  router.delete("/:id", controller.remove);

  return router;
}

module.exports = { createCrudRouter };
*/}),

    "src/routes/health.routes.js": fileText(function () {/*
const router = require("express").Router();

router.get("/", (req, res) => {
  res.json({
    ok: true,
    service: "backend-api",
    status: "healthy",
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
*/}),

    "src/routes/auth.routes.js": fileText(function () {/*
const router = require("express").Router();
const { login, logout, me } = require("../controllers/auth.controller");
const { requireAuth } = require("../middlewares/auth.middleware");

router.post("/login", login);
router.post("/logout", requireAuth, logout);
router.get("/me", requireAuth, me);

module.exports = router;
*/}),

    "src/routes/admin.routes.js": fileText(function () {/*
const router = require("express").Router();
const { getDashboard } = require("../controllers/admin.controller");
const { requireAuth, requireRole } = require("../middlewares/auth.middleware");

router.get("/dashboard", requireAuth, requireRole("admin"), getDashboard);

module.exports = router;
*/}),

    "src/routes/users.routes.js": fileText(function () {/*
const router = require("express").Router();
const controller = require("../controllers/users.controller");
const { requireAuth, requireRole } = require("../middlewares/auth.middleware");

router.use(requireAuth, requireRole("admin"));

router.get("/", controller.listUsers);
router.post("/", controller.createUser);
router.get("/:id", controller.getUser);
router.put("/:id", controller.updateUser);
router.delete("/:id", controller.deleteUser);

module.exports = router;
*/}),

    "src/controllers/clientHistory.controller.js": fileText(function () {/*
const { query } = require("../config/db");

async function safeQuery(sql, params) {
  try {
    const result = await query(sql, params);
    return result.rows;
  } catch (error) {
    return [];
  }
}

async function getClientHistory(req, res, next) {
  try {
    const clientId = req.params.id;

    const customerResult = await query("SELECT * FROM customers WHERE id = $1", [clientId]);
    const customer = customerResult.rows[0] || null;

    const orders = await safeQuery(
      "SELECT * FROM v_order_summary WHERE customer_id = $1 ORDER BY created_at DESC",
      [clientId]
    );

    const orderIds = orders.map((item) => item.id);

    const orderItems = orderIds.length
      ? await safeQuery("SELECT * FROM order_items WHERE order_id = ANY($1::bigint[]) ORDER BY order_id DESC, id ASC", [orderIds])
      : [];

    const payments = orderIds.length
      ? await safeQuery("SELECT * FROM payments WHERE order_id = ANY($1::bigint[]) ORDER BY created_at DESC", [orderIds])
      : [];

    const sales = orderIds.length
      ? await safeQuery("SELECT * FROM ventas WHERE order_id = ANY($1::bigint[]) ORDER BY created_at DESC", [orderIds])
      : [];

    const documents = await safeQuery(
      "SELECT * FROM documents WHERE customer_id = $1 ORDER BY created_at DESC",
      [clientId]
    );

    res.json({
      ok: true,
      data: {
        customer,
        orders,
        orderItems,
        payments,
        sales,
        documents
      }
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { getClientHistory };
*/}),

    "src/controllers/crud.controller.js": fileText(function () {/*
const { createCrudRepository } = require("../repositories/crud.repository");
const logsRepo = require("../repositories/logs.repository");
const { createHttpError } = require("../utils/httpError");

function extractRelations(item) {
  const relations = {};

  for (const [key, value] of Object.entries(item || {})) {
    if (key.endsWith("_id") && value !== null && value !== undefined) {
      relations[key] = value;
    }
  }

  return relations;
}

function createCrudController(mod) {
  const repo = createCrudRepository(mod);

  async function list(req, res, next) {
    try {
      const data = await repo.list({
        limit: req.query.limit,
        offset: req.query.offset
      });

      res.json({ ok: true, data });
    } catch (error) {
      next(error);
    }
  }

  async function getById(req, res, next) {
    try {
      const item = await repo.findById(req.params.id);

      if (!item) {
        throw createHttpError(404, "REGISTRO_NO_ENCONTRADO");
      }

      res.json({ ok: true, data: item });
    } catch (error) {
      next(error);
    }
  }

  async function create(req, res, next) {
    try {
      if (mod.allowCreate === false) {
        throw createHttpError(405, "CREACION_NO_PERMITIDA");
      }

      const item = await repo.create(req.body, req.user.id);

      await logsRepo.writeLog(req.user.id, mod.key + ".crear", mod.tableName, item.id, extractRelations(item), {});

      res.status(201).json({ ok: true, data: item });
    } catch (error) {
      next(error);
    }
  }

  async function update(req, res, next) {
    try {
      if (mod.allowUpdate === false) {
        throw createHttpError(405, "EDICION_NO_PERMITIDA");
      }

      const existing = await repo.findById(req.params.id);

      if (!existing) {
        throw createHttpError(404, "REGISTRO_NO_ENCONTRADO");
      }

      const item = await repo.update(req.params.id, req.body);

      await logsRepo.writeLog(req.user.id, mod.key + ".editar", mod.tableName, item.id, extractRelations(item), {
        fields: Object.keys(req.body || {})
      });

      res.json({ ok: true, data: item });
    } catch (error) {
      next(error);
    }
  }

  async function remove(req, res, next) {
    try {
      if (mod.allowDelete === false) {
        throw createHttpError(405, "ELIMINACION_NO_PERMITIDA");
      }

      const existing = await repo.findById(req.params.id);

      if (!existing) {
        throw createHttpError(404, "REGISTRO_NO_ENCONTRADO");
      }

      await repo.remove(req.params.id);

      await logsRepo.writeLog(req.user.id, mod.key + ".eliminar", mod.tableName, req.params.id, extractRelations(existing), {});

      res.json({ ok: true });
    } catch (error) {
      next(error);
    }
  }

  async function convertToOrder(req, res, next) {
    try {
      if (mod.key !== "carts") {
        throw createHttpError(400, "ACCION_INVALIDA");
      }

      const result = await repo.convertCartToOrder(req.params.id, req.user.id);

      await logsRepo.writeLog(req.user.id, "carritos.convertir_en_orden", "carts", req.params.id, {
        cart_id: req.params.id,
        order_id: result.order.id,
        customer_id: result.order.customer_id
      }, {
        copiedItems: result.copiedItems
      });

      res.json({ ok: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  return {
    list,
    getById,
    create,
    update,
    remove,
    convertToOrder
  };
}

module.exports = { createCrudController };
*/}),

    "src/controllers/auth.controller.js": fileText(function () {/*
const { env } = require("../config/env");
const usersRepo = require("../repositories/users.repository");
const sessionsRepo = require("../repositories/sessions.repository");
const logsRepo = require("../repositories/logs.repository");
const { verifyPassword } = require("../utils/password");
const { createSessionToken, hashToken } = require("../utils/crypto");
const { createHttpError } = require("../utils/httpError");
const { normalizeEmail, safeUser } = require("../utils/user");

const LOCK_AFTER_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: env.SESSION_DAYS * 24 * 60 * 60 * 1000
  };
}

async function login(req, res, next) {
  try {
    const email = normalizeEmail(req.body.email);
    const password = String(req.body.password || "");

    if (!email || !password) {
      throw createHttpError(400, "EMAIL_Y_PASSWORD_REQUERIDOS");
    }

    const user = await usersRepo.findByEmailNormalized(email);

    if (!user || user.status !== "activo") {
      throw createHttpError(401, "CREDENCIALES_INVALIDAS");
    }

    if (user.locked_until && new Date(user.locked_until).getTime() > Date.now()) {
      throw createHttpError(401, "CREDENCIALES_INVALIDAS");
    }

    const validPassword = await verifyPassword(password, user.password_hash);

    if (!validPassword) {
      const nextCount = Number(user.failed_login_count || 0) + 1;
      const lockedUntil = nextCount >= LOCK_AFTER_ATTEMPTS
        ? new Date(Date.now() + LOCK_MINUTES * 60 * 1000)
        : null;

      await usersRepo.recordFailedLogin(user.id, nextCount, lockedUntil);
      throw createHttpError(401, "CREDENCIALES_INVALIDAS");
    }

    const rawToken = createSessionToken();
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + env.SESSION_DAYS * 24 * 60 * 60 * 1000);

    await sessionsRepo.createSession({
      userId: user.id,
      tokenHash,
      userAgent: req.headers["user-agent"] || null,
      ipAddress: req.ip,
      expiresAt
    });

    await usersRepo.recordSuccessfulLogin(user.id);
    await logsRepo.writeLog(user.id, "auth.login", "users", user.id, { user_id: user.id }, { ip: req.ip });

    res.cookie(env.COOKIE_NAME, rawToken, sessionCookieOptions());

    res.json({
      ok: true,
      token: rawToken,
      user: safeUser(user)
    });
  } catch (error) {
    next(error);
  }
}

async function logout(req, res, next) {
  try {
    if (req.session && req.session.id) {
      await sessionsRepo.revokeSession(req.session.id);
      await logsRepo.writeLog(req.user.id, "auth.logout", "users", req.user.id, { user_id: req.user.id }, {});
    }

    res.clearCookie(env.COOKIE_NAME, sessionCookieOptions());

    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
}

function me(req, res) {
  res.json({
    ok: true,
    user: safeUser(req.user)
  });
}

module.exports = { login, logout, me };
*/}),

    "src/controllers/admin.controller.js": fileText(function () {/*
const usersRepo = require("../repositories/users.repository");
const sessionsRepo = require("../repositories/sessions.repository");

async function getDashboard(req, res, next) {
  try {
    const stats = await usersRepo.getUserStats();
    const activeSessions = await sessionsRepo.countActiveSessions();

    res.json({
      ok: true,
      data: {
        mode: "database",
        currentAdmin: req.user.email,
        totalUsers: Number(stats.total_users),
        activeUsers: Number(stats.active_users),
        admins: Number(stats.admins),
        activeSessions: Number(activeSessions),
        systemStatus: "operativo"
      }
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { getDashboard };
*/}),

    "src/controllers/users.controller.js": fileText(function () {/*
const usersRepo = require("../repositories/users.repository");
const sessionsRepo = require("../repositories/sessions.repository");
const logsRepo = require("../repositories/logs.repository");
const { hashPassword } = require("../utils/password");
const { createHttpError } = require("../utils/httpError");
const { normalizeEmail, safeUser, isValidEmail } = require("../utils/user");
const { env } = require("../config/env");

const VALID_ROLES = ["admin", "user"];
const VALID_STATUS = ["activo", "inactivo"];

async function listUsers(req, res, next) {
  try {
    const users = await usersRepo.listUsers();

    res.json({
      ok: true,
      data: users.map(safeUser)
    });
  } catch (error) {
    next(error);
  }
}

async function getUser(req, res, next) {
  try {
    const user = await usersRepo.findById(req.params.id);

    if (!user) {
      throw createHttpError(404, "USUARIO_NO_ENCONTRADO");
    }

    res.json({
      ok: true,
      data: safeUser(user)
    });
  } catch (error) {
    next(error);
  }
}

async function createUser(req, res, next) {
  try {
    const name = String(req.body.name || "").trim();
    const email = normalizeEmail(req.body.email);
    const password = String(req.body.password || "");
    const role = String(req.body.role || "user");
    const status = String(req.body.status || "activo");

    if (req.body.password2 !== undefined && String(req.body.password2) !== password) {
      throw createHttpError(400, "PASSWORD_CONFIRMACION_NO_COINCIDE");
    }

    if (!name || !email || !password) {
      throw createHttpError(400, "NOMBRE_EMAIL_Y_PASSWORD_REQUERIDOS");
    }

    if (!isValidEmail(email)) {
      throw createHttpError(400, "EMAIL_INVALIDO");
    }

    if (password.length < env.PASSWORD_MIN_LENGTH) {
      throw createHttpError(400, "PASSWORD_MUY_CORTA", {
        minLength: env.PASSWORD_MIN_LENGTH
      });
    }

    if (!VALID_ROLES.includes(role)) {
      throw createHttpError(400, "ROL_INVALIDO");
    }

    if (!VALID_STATUS.includes(status)) {
      throw createHttpError(400, "ESTADO_INVALIDO");
    }

    const existing = await usersRepo.findByEmailNormalized(email);

    if (existing) {
      throw createHttpError(409, "EMAIL_YA_EXISTE");
    }

    const passwordHash = await hashPassword(password);

    const user = await usersRepo.createUser({
      name,
      email,
      passwordHash,
      role,
      status
    });

    await logsRepo.writeLog(req.user.id, "users.crear", "users", user.id, { user_id: user.id }, { email, role });

    res.status(201).json({
      ok: true,
      data: safeUser(user)
    });
  } catch (error) {
    next(error);
  }
}

async function updateUser(req, res, next) {
  try {
    const target = await usersRepo.findById(req.params.id);

    if (!target) {
      throw createHttpError(404, "USUARIO_NO_ENCONTRADO");
    }

    const patch = {};

    if (req.body.name !== undefined) {
      const name = String(req.body.name || "").trim();

      if (!name) {
        throw createHttpError(400, "NOMBRE_INVALIDO");
      }

      patch.name = name;
    }

    if (req.body.email !== undefined) {
      const email = normalizeEmail(req.body.email);

      if (!isValidEmail(email)) {
        throw createHttpError(400, "EMAIL_INVALIDO");
      }

      const existing = await usersRepo.findByEmailNormalized(email);

      if (existing && existing.id !== target.id) {
        throw createHttpError(409, "EMAIL_YA_EXISTE");
      }

      patch.email = email;
    }

    if (req.body.role !== undefined) {
      const role = String(req.body.role);

      if (!VALID_ROLES.includes(role)) {
        throw createHttpError(400, "ROL_INVALIDO");
      }

      if (target.id === req.user.id && role !== "admin") {
        throw createHttpError(409, "NO_PUEDE_QUITARSE_ADMIN");
      }

      patch.role = role;
    }

    if (req.body.status !== undefined) {
      const status = String(req.body.status);

      if (!VALID_STATUS.includes(status)) {
        throw createHttpError(400, "ESTADO_INVALIDO");
      }

      if (target.id === req.user.id && status !== "activo") {
        throw createHttpError(409, "NO_PUEDE_DESACTIVARSE_A_SI_MISMO");
      }

      patch.status = status;
    }

    if (req.body.password) {
      const password = String(req.body.password);

      if (password.length < env.PASSWORD_MIN_LENGTH) {
        throw createHttpError(400, "PASSWORD_MUY_CORTA", {
          minLength: env.PASSWORD_MIN_LENGTH
        });
      }

      patch.passwordHash = await hashPassword(password);
    }

    if (Object.keys(patch).length === 0) {
      throw createHttpError(400, "SIN_CAMPOS_PARA_ACTUALIZAR");
    }

    const user = await usersRepo.updateUser(target.id, patch);

    await logsRepo.writeLog(req.user.id, "users.editar", "users", target.id, { user_id: target.id }, {
      fields: Object.keys(patch)
    });

    if (patch.passwordHash || patch.status === "inactivo") {
      await sessionsRepo.revokeUserSessions(target.id);
    }

    res.json({
      ok: true,
      data: safeUser(user)
    });
  } catch (error) {
    next(error);
  }
}

async function deleteUser(req, res, next) {
  try {
    const target = await usersRepo.findById(req.params.id);

    if (!target) {
      throw createHttpError(404, "USUARIO_NO_ENCONTRADO");
    }

    if (target.id === req.user.id) {
      throw createHttpError(409, "NO_PUEDE_ELIMINARSE_A_SI_MISMO");
    }

    if (target.role === "admin") {
      const activeAdmins = await usersRepo.countActiveAdmins();

      if (Number(activeAdmins) <= 1) {
        throw createHttpError(409, "NO_PUEDE_ELIMINAR_ULTIMO_ADMIN");
      }
    }

    await usersRepo.deleteUser(target.id);

    await logsRepo.writeLog(req.user.id, "users.eliminar", "users", target.id, { user_id: target.id }, {
      email: target.email
    });

    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser
};
*/}),

    "src/middlewares/auth.middleware.js": fileText(function () {/*
const { env } = require("../config/env");
const sessionsRepo = require("../repositories/sessions.repository");
const { createHttpError } = require("../utils/httpError");
const { hashToken } = require("../utils/crypto");

async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    const bearerToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
    const rawToken = bearerToken || (req.cookies ? req.cookies[env.COOKIE_NAME] : null);

    if (!rawToken) {
      throw createHttpError(401, "AUTH_REQUERIDA");
    }

    const tokenHash = hashToken(rawToken);
    const session = await sessionsRepo.findActiveSessionWithUser(tokenHash);

    if (!session) {
      throw createHttpError(401, "SESION_INVALIDA");
    }

    req.session = {
      id: session.session_id,
      expiresAt: session.expires_at
    };

    req.user = {
      id: session.user_id,
      name: session.name,
      email: session.email,
      email_normalized: session.email_normalized,
      role: session.role,
      status: session.status,
      created_at: session.user_created_at,
      updated_at: session.user_updated_at
    };

    next();
  } catch (error) {
    next(error);
  }
}

function requireRole(...roles) {
  return function roleMiddleware(req, res, next) {
    if (!req.user) {
      return next(createHttpError(401, "AUTH_REQUERIDA"));
    }

    if (!roles.includes(req.user.role)) {
      return next(createHttpError(403, "PROHIBIDO"));
    }

    next();
  };
}

module.exports = { requireAuth, requireRole };
*/}),

    "src/middlewares/logger.middleware.js": fileText(function () {/*
function requestLogger(req, res, next) {
  const startedAt = Date.now();

  res.on("finish", () => {
    const durationMs = Date.now() - startedAt;

    console.info(JSON.stringify({
      method: req.method,
      path: req.originalUrl,
      status: res.statusCode,
      durationMs
    }));
  });

  next();
}

module.exports = { requestLogger };
*/}),

    "src/middlewares/error.middleware.js": fileText(function () {/*
function notFoundHandler(req, res, next) {
  res.status(404).json({
    ok: false,
    error: {
      message: "RUTA_NO_ENCONTRADA",
      path: req.originalUrl
    }
  });
}

function errorHandler(error, req, res, next) {
  const status = error.status
    || (error.code === "23503" ? 409 : null)
    || (error.code === "23505" ? 409 : null)
    || (error.code === "23514" ? 400 : null)
    || (error.code === "23502" ? 400 : null)
    || 500;

  if (status >= 500) {
    console.error(error);
  }

  res.status(status).json({
    ok: false,
    error: {
      message: error.message || "ERROR_INTERNO",
      details: error.details || null
    }
  });
}

module.exports = { notFoundHandler, errorHandler };
*/}),

    "src/repositories/crud.repository.js": fileText(function () {/*
const { pool, query } = require("../config/db");
const { createHttpError } = require("../utils/httpError");

function createCrudRepository(mod) {
  const tableName = mod.tableName;
  const sourceName = mod.listView || mod.tableName;
  const fields = mod.fields || [];
  const allColumns = fields.map((field) => field.name);
  const createableFields = fields.filter((field) => !field.readonly && field.createable !== false).map((field) => field.name);
  const editableFields = fields.filter((field) => !field.readonly && field.editable !== false).map((field) => field.name);

  function normalizeLimit(value) {
    const parsed = Number(value || 500);

    if (!Number.isFinite(parsed)) return 500;

    return Math.min(Math.max(parsed, 1), 500);
  }

  function normalizeOffset(value) {
    const parsed = Number(value || 0);

    if (!Number.isFinite(parsed)) return 0;

    return Math.max(parsed, 0);
  }

  function normalizeValue(field, value) {
    if (value === undefined) return undefined;
    if (value === "") return null;

    if (field.type === "number") {
      const numberValue = Number(value);

      if (!Number.isFinite(numberValue)) {
        throw createHttpError(400, "CAMPO_NUMERICO_INVALIDO", { field: field.name });
      }

      if (field.minValue !== undefined && field.minValue !== null && numberValue < Number(field.minValue)) {
        throw createHttpError(400, "CAMPO_NUMERICO_BAJO_MINIMO", {
          field: field.name,
          minValue: field.minValue
        });
      }

      return numberValue;
    }

    if (field.type === "json") {
      if (typeof value === "object") return value;

      try {
        return JSON.parse(value);
      } catch (error) {
        return {};
      }
    }

    if (field.type === "relation") {
      return value === null ? null : String(value).trim();
    }

    if (field.type === "date") {
      return value === null ? null : String(value).trim();
    }

    return String(value).trim();
  }

  function normalizeInput(input, mode) {
    const data = {};
    const allowedFields = mode === "create" ? createableFields : editableFields;

    for (const field of fields) {
      if (!allowedFields.includes(field.name)) continue;

      const value = normalizeValue(field, input[field.name]);

      if (mode === "create" && field.required && (value === undefined || value === null || value === "")) {
        throw createHttpError(400, "CAMPO_REQUERIDO", { field: field.name });
      }

      if (value !== undefined) {
        data[field.name] = value;
      }
    }

    if (mode === "create") {
      for (const field of fields) {
        if (!allowedFields.includes(field.name)) continue;

        if (data[field.name] === undefined && field.defaultValue !== undefined) {
          data[field.name] = field.defaultValue;
        }
      }
    }

    return data;
  }

  function validateConstraints(data) {
    for (const constraint of mod.constraints || []) {
      if (constraint.type === "exactlyOneOf") {
        const count = constraint.fields.filter((field) => data[field] !== null && data[field] !== undefined && data[field] !== "").length;

        if (count !== 1) {
          throw createHttpError(400, constraint.message || "DEBE_SELECCIONAR_SOLO_UN_CAMPO", {
            fields: constraint.fields
          });
        }
      }

      if (constraint.type === "atLeastOneOf") {
        const count = constraint.fields.filter((field) => data[field] !== null && data[field] !== undefined && data[field] !== "").length;

        if (count < 1) {
          throw createHttpError(400, constraint.message || "DEBE_VINCULAR_AL_MENOS_UN_CAMPO", {
            fields: constraint.fields
          });
        }
      }
    }
  }

  function isAutoField(column) {
    return (mod.autoFields || []).some((item) => item.targetField === column);
  }

  function isPriceSnapshotField(column) {
    return mod.priceSnapshot && mod.priceSnapshot.targetField === column;
  }

  async function applyPriceSnapshot(data, merged) {
    if (!mod.priceSnapshot) return;

    const snapshot = mod.priceSnapshot;
    const source = snapshot.sources.find((item) => merged[item.relationField]);

    if (!source) {
      throw createHttpError(400, "FUENTE_PRECIO_REQUERIDA");
    }

    const result = await query(
      `SELECT ${source.priceColumn} AS price FROM ${source.table} WHERE id = $1`,
      [merged[source.relationField]]
    );

    if (result.rowCount === 0) {
      throw createHttpError(400, "FUENTE_PRECIO_NO_EXISTE", {
        field: source.relationField
      });
    }

    data[snapshot.targetField] = Number(result.rows[0].price || 0);
    merged[snapshot.targetField] = data[snapshot.targetField];
  }

  async function applyAutoFields(data, merged) {
    for (const autoField of mod.autoFields || []) {
      const sourceId = merged[autoField.sourceRelationField];

      if (!sourceId) {
        throw createHttpError(400, "RELACION_REQUERIDA_PARA_CAMPO_AUTO", {
          field: autoField.targetField,
          source: autoField.sourceRelationField
        });
      }

      const result = await query(
        `SELECT ${autoField.sourceColumn} AS value FROM ${autoField.sourceTable} WHERE id = $1`,
        [sourceId]
      );

      if (result.rowCount === 0) {
        throw createHttpError(400, "RELACION_AUTO_NO_EXISTE", {
          field: autoField.sourceRelationField
        });
      }

      data[autoField.targetField] = result.rows[0].value;
      merged[autoField.targetField] = result.rows[0].value;
    }
  }

  async function list(options = {}) {
    const limit = normalizeLimit(options.limit);
    const offset = normalizeOffset(options.offset);

    const result = await query(
      `SELECT id, ${allColumns.join(", ")}, created_by, created_at, updated_at
       FROM ${sourceName}
       ORDER BY created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    return result.rows;
  }

  async function findById(id) {
    const result = await query(
      `SELECT id, ${allColumns.join(", ")}, created_by, created_at, updated_at
       FROM ${sourceName}
       WHERE id = $1`,
      [id]
    );

    return result.rows[0] || null;
  }

  async function upsertCartItem(data, userId) {
    if (!data.cart_id) {
      throw createHttpError(400, "CARRITO_REQUERIDO");
    }

    const quantity = Number(data.quantity || 1);

    if (!Number.isFinite(quantity) || quantity <= 0) {
      throw createHttpError(400, "CANTIDAD_INVALIDA");
    }

    let conflictField = null;

    if (data.product_id) {
      conflictField = "product_id";
    }

    if (data.service_id) {
      conflictField = "service_id";
    }

    if (!conflictField) {
      throw createHttpError(400, "ITEM_REQUIERE_PRODUCTO_O_SERVICIO");
    }

    const insertColumns = [];
    const values = [];

    function pushColumn(column, value) {
      if (value !== undefined) {
        insertColumns.push(column);
        values.push(value);
      }
    }

    pushColumn("cart_id", data.cart_id);
    pushColumn("product_id", data.product_id || null);
    pushColumn("service_id", data.service_id || null);
    pushColumn("description", data.description || null);
    pushColumn("quantity", quantity);
    pushColumn("unit_price_net_snapshot", data.unit_price_net_snapshot);
    pushColumn("created_by", userId || null);

    const placeholders = values.map((_, index) => "$" + (index + 1));

    const result = await query(
      `INSERT INTO cart_items (${insertColumns.join(", ")})
       VALUES (${placeholders.join(", ")})
       ON CONFLICT (cart_id, ${conflictField})
       WHERE ${conflictField} IS NOT NULL
       DO UPDATE SET
         quantity = cart_items.quantity + EXCLUDED.quantity,
         unit_price_net_snapshot = EXCLUDED.unit_price_net_snapshot,
         description = COALESCE(EXCLUDED.description, cart_items.description),
         updated_at = now()
       RETURNING *`,
      values
    );

    return result.rows[0];
  }

  async function create(input, userId) {
    const data = normalizeInput(input, "create");
    const merged = { ...data };

    validateConstraints(merged);
    await applyPriceSnapshot(data, merged);
    await applyAutoFields(data, merged);

    if (mod.key === "cart_items") {
      return upsertCartItem(data, userId);
    }

    if (Object.keys(data).length === 0) {
      throw createHttpError(400, "SIN_CAMPOS_PARA_CREAR");
    }

    const insertColumns = Object.keys(data);
    const values = Object.values(data);

    for (const column of insertColumns) {
      const field = fields.find((item) => item.name === column);

      if (!field || field.virtual || (field.readonly && !isAutoField(column) && !isPriceSnapshotField(column))) {
        throw createHttpError(400, "CAMPO_INVALIDO", { field: column });
      }
    }

    insertColumns.push("created_by");
    values.push(userId || null);

    const placeholders = values.map((_, index) => "$" + (index + 1));

    const result = await query(
      `INSERT INTO ${tableName} (${insertColumns.join(", ")})
       VALUES (${placeholders.join(", ")})
       RETURNING *`,
      values
    );

    return result.rows[0];
  }

  async function update(id, input) {
    const existing = await findById(id);

    if (!existing) {
      return null;
    }

    const data = normalizeInput(input, "update");
    const merged = { ...existing, ...data };

    validateConstraints(merged);
    await applyPriceSnapshot(data, merged);
    await applyAutoFields(data, merged);

    if (Object.keys(data).length === 0) {
      throw createHttpError(400, "SIN_CAMPOS_PARA_ACTUALIZAR");
    }

    const sets = [];
    const values = [];

    for (const column of Object.keys(data)) {
      const field = fields.find((item) => item.name === column);

      if (!field || field.virtual || (field.readonly && !isAutoField(column) && !isPriceSnapshotField(column))) {
        throw createHttpError(400, "CAMPO_INVALIDO", { field: column });
      }

      values.push(data[column]);
      sets.push(column + " = $" + values.length);
    }

    values.push(id);

    const result = await query(
      `UPDATE ${tableName}
       SET ${sets.join(", ")}
       WHERE id = $${values.length}
       RETURNING *`,
      values
    );

    return result.rows[0] || null;
  }

  async function remove(id) {
    await query(`DELETE FROM ${tableName} WHERE id = $1`, [id]);
  }

    async function convertCartToOrder(cartId, userId) {
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const cartResult = await client.query("SELECT * FROM carts WHERE id = $1", [cartId]);
      const cart = cartResult.rows[0];

      if (!cart) {
        throw createHttpError(404, "CARRITO_NO_ENCONTRADO");
      }

      if (cart.status === "convertido") {
        throw createHttpError(409, "CARRITO_YA_CONVERTIDO");
      }

      const itemsResult = await client.query("SELECT * FROM cart_items WHERE cart_id = $1 ORDER BY id ASC", [cartId]);
      const items = itemsResult.rows;

      if (items.length === 0) {
        throw createHttpError(409, "CARRITO_SIN_ITEMS");
      }

      const orderResult = await client.query(
        `INSERT INTO orders (cart_id, customer_id, status, notes, created_by)
         VALUES ($1, $2, 'pendiente', $3, $4)
         RETURNING *`,
        [cart.id, cart.customer_id, "Creada desde carrito ID " + cart.id, userId || null]
      );

      const order = orderResult.rows[0];

      const orderItemColumnsResult = await client.query(
        `SELECT column_name
         FROM information_schema.columns
         WHERE table_schema = 'public'
           AND table_name = 'order_items'`
      );

      const orderItemColumns = new Set(
        orderItemColumnsResult.rows.map((row) => row.column_name)
      );

      for (const item of items) {
        const insertColumns = ["order_id"];
        const values = [order.id];

        function pushColumn(column, value) {
          if (orderItemColumns.has(column)) {
            insertColumns.push(column);
            values.push(value);
          }
        }

        pushColumn("product_id", item.product_id || null);
        pushColumn("service_id", item.service_id || null);
        pushColumn("description", item.description || null);
        pushColumn("quantity", item.quantity);
        pushColumn("unit_price_net_snapshot", item.unit_price_net_snapshot);
        pushColumn("created_by", userId || null);

        const placeholders = values.map((_, index) => "$" + (index + 1));

        await client.query(
          `INSERT INTO order_items (${insertColumns.join(", ")})
           VALUES (${placeholders.join(", ")})`,
          values
        );
      }

      await client.query("UPDATE carts SET status = 'convertido' WHERE id = $1", [cartId]);

      await client.query("COMMIT");

      return {
        cart,
        order,
        copiedItems: items.length
      };
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  return {
    list,
    findById,
    create,
    update,
    remove,
    convertCartToOrder
  };
}

module.exports = { createCrudRepository };
*/}),

    "src/repositories/logs.repository.js": fileText(function () {/*
const { query } = require("../config/db");

async function writeLog(userId, action, entity, entityId, relations = {}, metadata = {}) {
  await query(
    `INSERT INTO logs (user_id, created_by, action, entity, entity_id, relations, metadata)
     VALUES ($1, $1, $2, $3, $4, $5::jsonb, $6::jsonb)`,
    [
      userId || null,
      action,
      entity || null,
      entityId === undefined || entityId === null ? null : String(entityId),
      JSON.stringify(relations || {}),
      JSON.stringify(metadata || {})
    ]
  );
}

module.exports = { writeLog };
*/}),

    "src/repositories/users.repository.js": fileText(function () {/*
const { query } = require("../config/db");
const { normalizeEmail } = require("../utils/user");

async function listUsers() {
  const result = await query(
    `SELECT id, name, email, email_normalized, role, status, failed_login_count, locked_until,
            last_login_at, password_changed_at, is_seed_admin, created_at, updated_at
     FROM users
     ORDER BY created_at DESC`
  );

  return result.rows;
}

async function findById(id) {
  const result = await query("SELECT * FROM users WHERE id = $1", [id]);
  return result.rows[0] || null;
}

async function findByEmailNormalized(emailNormalized) {
  const result = await query("SELECT * FROM users WHERE email_normalized = $1", [emailNormalized]);
  return result.rows[0] || null;
}

async function createUser({ name, email, passwordHash, role, status }) {
  const emailNormalized = normalizeEmail(email);

  const result = await query(
    `INSERT INTO users (name, email, email_normalized, password_hash, role, status)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [name, emailNormalized, emailNormalized, passwordHash, role, status]
  );

  return result.rows[0];
}

async function updateUser(id, patch) {
  const sets = [];
  const values = [];

  function add(column, value) {
    values.push(value);
    sets.push(column + " = $" + values.length);
  }

  if (patch.name !== undefined) add("name", patch.name);

  if (patch.email !== undefined) {
    add("email", normalizeEmail(patch.email));
    add("email_normalized", normalizeEmail(patch.email));
  }

  if (patch.role !== undefined) add("role", patch.role);
  if (patch.status !== undefined) add("status", patch.status);

  if (patch.passwordHash !== undefined) {
    add("password_hash", patch.passwordHash);
    add("password_changed_at", new Date());
  }

  values.push(id);

  const result = await query(
    "UPDATE users SET " + sets.join(", ") + " WHERE id = $" + values.length + " RETURNING *",
    values
  );

  return result.rows[0] || null;
}

async function deleteUser(id) {
  await query("DELETE FROM users WHERE id = $1", [id]);
}

async function recordFailedLogin(id, count, lockedUntil) {
  await query(
    "UPDATE users SET failed_login_count = $2, locked_until = $3 WHERE id = $1",
    [id, count, lockedUntil]
  );
}

async function recordSuccessfulLogin(id) {
  await query(
    "UPDATE users SET failed_login_count = 0, locked_until = NULL, last_login_at = now() WHERE id = $1",
    [id]
  );
}

async function countActiveAdmins() {
  const result = await query(
    "SELECT count(*)::int AS count FROM users WHERE role = 'admin' AND status = 'activo'"
  );

  return result.rows[0].count;
}

async function getUserStats() {
  const result = await query(
    `SELECT
       count(*)::int AS total_users,
       count(*) FILTER (WHERE status = 'activo')::int AS active_users,
       count(*) FILTER (WHERE role = 'admin')::int AS admins
     FROM users`
  );

  return result.rows[0];
}

module.exports = {
  listUsers,
  findById,
  findByEmailNormalized,
  createUser,
  updateUser,
  deleteUser,
  recordFailedLogin,
  recordSuccessfulLogin,
  countActiveAdmins,
  getUserStats
};
*/}),

    "src/repositories/sessions.repository.js": fileText(function () {/*
const { query } = require("../config/db");

async function createSession({ userId, tokenHash, userAgent, ipAddress, expiresAt }) {
  const result = await query(
    `INSERT INTO auth_sessions (user_id, token_hash, user_agent, ip_address, expires_at)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [userId, tokenHash, userAgent, ipAddress, expiresAt]
  );

  return result.rows[0];
}

async function findActiveSessionWithUser(tokenHash) {
  const result = await query(
    `SELECT
       s.id AS session_id,
       s.expires_at,
       u.id AS user_id,
       u.name,
       u.email,
       u.email_normalized,
       u.role,
       u.status,
       u.created_at AS user_created_at,
       u.updated_at AS user_updated_at
     FROM auth_sessions s
     INNER JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1
       AND s.revoked_at IS NULL
       AND s.expires_at > now()
       AND u.status = 'activo'
     LIMIT 1`,
    [tokenHash]
  );

  return result.rows[0] || null;
}

async function revokeSession(id) {
  await query("UPDATE auth_sessions SET revoked_at = now() WHERE id = $1", [id]);
}

async function revokeUserSessions(userId) {
  await query(
    "UPDATE auth_sessions SET revoked_at = now() WHERE user_id = $1 AND revoked_at IS NULL",
    [userId]
  );
}

async function countActiveSessions() {
  const result = await query(
    "SELECT count(*)::int AS count FROM auth_sessions WHERE revoked_at IS NULL AND expires_at > now()"
  );

  return result.rows[0].count;
}

module.exports = {
  createSession,
  findActiveSessionWithUser,
  revokeSession,
  revokeUserSessions,
  countActiveSessions
};
*/}),

    "src/utils/password.js": fileText(function () {/*
const argon2 = require("argon2");
const { env } = require("../config/env");

async function hashPassword(password) {
  return argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: env.ARGON2_MEMORY_COST,
    timeCost: env.ARGON2_TIME_COST,
    parallelism: env.ARGON2_PARALLELISM
  });
}

async function verifyPassword(password, passwordHash) {
  return argon2.verify(passwordHash, password);
}

module.exports = { hashPassword, verifyPassword };
*/}),

    "src/utils/crypto.js": fileText(function () {/*
const crypto = require("crypto");

function createSessionToken() {
  return crypto.randomBytes(32).toString("hex");
}

function hashToken(token) {
  return crypto.createHash("sha256").update(String(token)).digest("hex");
}

module.exports = { createSessionToken, hashToken };
*/}),

    "src/utils/httpError.js": fileText(function () {/*
function createHttpError(status, message, details = null) {
  const error = new Error(message);
  error.status = status;
  error.details = details;
  return error;
}

module.exports = { createHttpError };
*/}),

    "src/utils/user.js": fileText(function () {/*
function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || ""));
}

function safeUser(user) {
  if (!user) return null;

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    failed_login_count: user.failed_login_count,
    locked_until: user.locked_until,
    last_login_at: user.last_login_at,
    password_changed_at: user.password_changed_at,
    is_seed_admin: user.is_seed_admin,
    created_at: user.created_at,
    updated_at: user.updated_at
  };
}

module.exports = {
  normalizeEmail,
  isValidEmail,
  safeUser
};
*/}),

    "public/modules.config.js": buildPublicModulesConfig(crudModules, includeUsersCrud),

    "public/docs.json": JSON.stringify(docsJson, null, 2),

    "public/docs.html": generatedDocsHtml(),

    "public/index.html": generatedAdminHtml(),

    "public/admin.js": generatedAdminJs()
  };

  if (includeTests) {
    files["tests/admin-modules.test.js"] = generatedAdminModulesTestJs();
  }

  return files;
}

function generatedAdminHtml() {
  return fileText(function () {/*
<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Admin</title>
    <link href="https://fonts.googleapis.com/css2?family=Lexend:wght@100..900&amp;display=swap" rel="stylesheet" />

    <style>
      :root {
        --bg: #0b0d10;
        --panel: #111418;
        --panel-2: #151922;
        --line: #252a33;
        --line-2: #303642;
        --text: #e5e7eb;
        --muted: #8b949e;
        --soft: #c9d1d9;
        --accent: #ff8a1f;
        --accent-2: #ffb05c;
        --accent-border: rgba(255, 146, 43, .42);
        --accent-border-soft: rgba(255, 146, 43, .28);
        --danger: #ef4444;
        --success: #22c55e;
        --warning: #eab308;
        --radius: 14px;
        --shadow: 0 18px 45px rgba(0, 0, 0, .32);
      }

      * {
        box-sizing: border-box;
      }

      body {
        margin: 0;
        font-family: "Lexend", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        background:
          radial-gradient(circle at top left, rgba(255, 124, 0, .44), transparent 34%),
          radial-gradient(circle at top right, rgba(255, 255, 255, .24), transparent 30%),
          radial-gradient(circle at bottom center, rgba(255, 94, 0, .30), transparent 40%),
          linear-gradient(135deg, #140700 0%, #2a1100 28%, #ff5e00 72%, #fff5ec 100%),
          var(--bg);
        color: var(--text);
      }

      header {
        position: sticky;
        top: 0;
        z-index: 10;
        background: rgba(20, 7, 0, .66);
        backdrop-filter: blur(18px);
        border-bottom: 1px solid var(--accent-border-soft);
        padding: 16px 28px;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      header strong {
        letter-spacing: -.04em;
        font-size: 18px;
        color: var(--accent);
      }

      main {
        max-width: 1440px;
        margin: 28px auto;
        padding: 0 18px 40px;
      }

      .card {
        background: linear-gradient(180deg, rgba(21, 25, 34, .98), rgba(17, 20, 24, .98));
        border: 1px solid var(--accent-border-soft);
        border-radius: var(--radius);
        padding: 22px;
        margin-bottom: 18px;
        box-shadow: var(--shadow);
      }

      h1, h2, h3 {
        margin-top: 0;
        letter-spacing: -.04em;
      }

      h1 {
        font-size: 28px;
      }

      h2 {
        font-size: 20px;
        color: #fff4e8;
      }

      h3 {
        font-size: 16px;
        color: var(--soft);
      }

      p {
        color: var(--muted);
      }

      label {
        display: block;
        font-size: 11px;
        font-weight: 700;
        margin-top: 12px;
        color: var(--muted);
        text-transform: uppercase;
        letter-spacing: .06em;
      }

      input, select, textarea, button {
        width: 100%;
        margin-top: 6px;
        padding: 11px 12px;
        border: 1px solid var(--line-2);
        border-radius: 10px;
        font-size: 14px;
        background: #0d1117;
        color: var(--text);
      }

      input:focus, select:focus, textarea:focus {
        outline: none;
        border-color: var(--accent);
        box-shadow: 0 0 0 3px rgba(255, 138, 31, .18);
      }

      input::placeholder,
      textarea::placeholder {
        color: rgba(255, 168, 92, .86);
      }

      textarea {
        min-height: 76px;
        resize: vertical;
      }

      button {
        background: linear-gradient(180deg, #ffb05c, #ff8a1f);
        color: #160900;
        cursor: pointer;
        border: 1px solid rgba(255, 196, 133, .55);
        font-weight: 700;
      }

      button:hover {
        border-color: #ffd1a3;
        filter: brightness(1.08);
      }

      button.secondary {
        background: rgba(255, 138, 31, .10);
        color: #ffd8b0;
        border-color: rgba(255, 138, 31, .28);
      }

      button.danger {
        background: rgba(239, 68, 68, .14);
        color: #fecaca;
        border-color: rgba(239, 68, 68, .38);
      }

      button.action {
        background: rgba(34, 197, 94, .13);
        color: #bbf7d0;
        border-color: rgba(34, 197, 94, .38);
      }

      button.light {
        background: rgba(255, 138, 31, .12);
        color: #ffe0bf;
        border-color: rgba(255, 138, 31, .22);
      }

      button.inline {
        width: auto;
        padding: 8px 10px;
        margin: 0 4px 0 0;
      }

      button:disabled {
        opacity: .45;
        cursor: not-allowed;
      }

      .grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 12px;
      }

      .form-grid {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 12px;
        align-items: end;
      }

      .module-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 12px;
        align-items: end;
      }

      .stat {
        background: #0d1117;
        border: 1px solid var(--accent-border);
        border-radius: 14px;
        padding: 16px;
        box-shadow:
          inset 0 0 0 1px rgba(255, 236, 214, .04),
          0 0 0 1px rgba(255, 102, 0, .05);
      }

      .stat span {
        color: var(--muted);
        font-size: 12px;
      }

      .stat strong {
        display: block;
        font-size: 28px;
        color: var(--text);
        margin-top: 6px;
      }

      .table-wrap {
        overflow-x: auto;
        border: 1px solid var(--accent-border);
        border-radius: 14px;
        margin-top: 18px;
        background: #0d1117;
      }

      table {
        width: 100%;
        border-collapse: collapse;
        min-width: 960px;
      }

      th, td {
        padding: 12px;
        border-bottom: 1px solid var(--line);
        text-align: left;
        font-size: 13px;
        vertical-align: top;
        color: var(--soft);
      }

      th {
        background: rgba(255, 138, 31, .08);
        color: #ffcf9c;
        font-size: 11px;
        text-transform: uppercase;
        letter-spacing: .06em;
      }

      tr:hover td {
        background: rgba(255, 255, 255, .025);
      }

      .hidden {
        display: none;
      }

      .message {
        margin-top: 12px;
        padding: 10px;
        border-radius: 10px;
        background: rgba(255, 138, 31, .10);
        border: 1px solid rgba(255, 138, 31, .24);
        color: var(--text);
        white-space: pre-wrap;
      }

      .tabs {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 18px;
      }

      .tabs button {
        width: auto;
        background: rgba(255, 138, 31, .08);
        color: #ffcf9c;
        border-color: rgba(255, 138, 31, .18);
        border-radius: 999px;
        padding: 10px 14px;
      }

      .tabs button.active {
        background: var(--accent);
        color: #160900;
        border-color: var(--accent);
      }

      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }

      .muted {
        color: var(--muted);
        font-size: 12px;
      }

      .mono {
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      }

      .compact-json {
        display: none;
        margin-top: 8px;
        max-width: 420px;
        white-space: pre-wrap;
        background: #05070a;
        color: #ffe8cf;
        padding: 10px;
        border-radius: 10px;
        border: 1px solid var(--accent-border);
      }

      .compact-json.open {
        display: block;
      }

      .pagination {
        display: flex;
        align-items: center;
        gap: 10px;
        margin: 12px 0;
      }

      .pagination button {
        width: auto;
      }

      .history-box {
        background: #0d1117;
        border: 1px solid var(--accent-border);
        border-radius: 14px;
        padding: 14px;
        margin-top: 14px;
      }

      @media (max-width: 900px) {
        .grid, .form-grid, .module-grid {
          grid-template-columns: 1fr;
        }

        table {
          min-width: 860px;
        }
      }
    </style>
  </head>

  <body>
    <header>
      <div><strong>Admin Console</strong></div>
      <button id="logoutButton" class="secondary inline hidden">Cerrar sesion</button>
    </header>

    <main>
      <section id="loginView" class="card">
        <h1>Login administrador</h1>

        <form id="loginForm">
          <label>Email</label>
          <input id="loginEmail" type="email" value="admin@admin.com" required />

          <label>Password</label>
          <input id="loginPassword" type="password" value="admin1234" required />

          <button type="submit">Entrar</button>
        </form>

        <div id="loginMessage" class="message hidden"></div>
      </section>

      <section id="adminView" class="hidden">
        <section class="card">
          <h1>Dashboard</h1>
          <p id="currentAdmin"></p>
          <div id="stats" class="grid"></div>
        </section>

        <section id="usersSection" class="card">
          <h2>Usuarios</h2>

          <form id="userForm" class="form-grid">
            <input id="editingUserId" type="hidden" />

            <div>
              <label>Nombre</label>
              <input id="userName" required />
            </div>

            <div>
              <label>Email</label>
              <input id="userEmail" type="email" required />
            </div>

            <div>
              <label>Password</label>
              <input id="userPassword" type="password" />
            </div>

            <div>
              <label>Rol</label>
              <select id="userRole">
                <option value="user">user</option>
                <option value="admin">admin</option>
              </select>
            </div>

            <div>
              <label>Estado</label>
              <select id="userStatus">
                <option value="activo">activo</option>
                <option value="inactivo">inactivo</option>
              </select>
            </div>

            <div class="actions">
              <button id="userSubmitButton" type="submit">Crear usuario</button>
              <button id="cancelUserEditButton" type="button" class="secondary hidden">Cancelar edicion</button>
            </div>
          </form>

          <div id="userMessage" class="message hidden"></div>

          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Email</th>
                  <th>Rol</th>
                  <th>Estado</th>
                  <th>Creado</th>
                  <th>Actualizado</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody id="usersTable"></tbody>
            </table>
          </div>
        </section>

        <section class="card">
          <h2>Modulos CRUD</h2>
          <div id="moduleTabs" class="tabs"></div>
          <div id="moduleContent"></div>
        </section>
      </section>
    </main>

    <script src="/modules.config.js"></script>
    <script src="/admin.js"></script>
  </body>
</html>
*/});
}

function generatedAdminJs() {
  return fileText(function () {/*
const loginView = document.getElementById("loginView");
const adminView = document.getElementById("adminView");
const logoutButton = document.getElementById("logoutButton");
const loginForm = document.getElementById("loginForm");
const usersSection = document.getElementById("usersSection");
const userForm = document.getElementById("userForm");
const editingUserId = document.getElementById("editingUserId");
const cancelUserEditButton = document.getElementById("cancelUserEditButton");
const userSubmitButton = document.getElementById("userSubmitButton");
const loginMessage = document.getElementById("loginMessage");
const userMessage = document.getElementById("userMessage");
const usersTable = document.getElementById("usersTable");
const stats = document.getElementById("stats");
const currentAdmin = document.getElementById("currentAdmin");
const moduleTabs = document.getElementById("moduleTabs");
const moduleContent = document.getElementById("moduleContent");

const CRUD_MODULES = window.APP_CRUD_MODULES || [];
const INCLUDE_USERS_CRUD = window.APP_INCLUDE_USERS_CRUD !== false;

let activeModuleKey = CRUD_MODULES[0] ? CRUD_MODULES[0].key : null;
let moduleEditState = {};
let usersCache = [];
let logPage = 0;
const LOG_LIMIT = 50;

function showMessage(element, message) {
  element.textContent = message;
  element.classList.remove("hidden");
}

function hideMessage(element) {
  element.textContent = "";
  element.classList.add("hidden");
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    ...options
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = data.error && data.error.message ? data.error.message : "REQUEST_ERROR";
    throw new Error(message);
  }

  return data;
}

function setLoggedIn(isLoggedIn) {
  loginView.classList.toggle("hidden", isLoggedIn);
  adminView.classList.toggle("hidden", !isLoggedIn);
  logoutButton.classList.toggle("hidden", !isLoggedIn);
  usersSection.classList.toggle("hidden", !INCLUDE_USERS_CRUD);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatDate(value) {
  return value ? new Date(value).toLocaleString() : "-";
}

function formatUser(id) {
  const user = usersCache.find((item) => item.id === id);
  return user ? user.email : "-";
}

function resetUserForm() {
  editingUserId.value = "";
  document.getElementById("userName").value = "";
  document.getElementById("userEmail").value = "";
  document.getElementById("userPassword").value = "";
  document.getElementById("userPassword").required = true;
  document.getElementById("userRole").value = "user";
  document.getElementById("userStatus").value = "activo";
  userSubmitButton.textContent = "Crear usuario";
  cancelUserEditButton.classList.add("hidden");
}

function fillUserForm(user) {
  editingUserId.value = user.id;
  document.getElementById("userName").value = user.name || "";
  document.getElementById("userEmail").value = user.email || "";
  document.getElementById("userPassword").value = "";
  document.getElementById("userPassword").required = false;
  document.getElementById("userRole").value = user.role || "user";
  document.getElementById("userStatus").value = user.status || "activo";
  userSubmitButton.textContent = "Guardar cambios";
  cancelUserEditButton.classList.remove("hidden");
  userForm.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderStats(data) {
  const items = [
    ["Usuarios", data.totalUsers],
    ["Activos", data.activeUsers],
    ["Admins", data.admins],
    ["Sesiones", data.activeSessions]
  ];

  stats.innerHTML = "";

  items.forEach((item) => {
    const div = document.createElement("div");
    div.className = "stat";
    div.innerHTML = "<span>" + item[0] + "</span><strong>" + item[1] + "</strong>";
    stats.appendChild(div);
  });
}

function renderUsers(users) {
  usersTable.innerHTML = "";

  users.forEach((user) => {
    const tr = document.createElement("tr");

    tr.innerHTML =
      "<td><span class='mono muted'>" + escapeHtml(user.id) + "</span></td>" +
      "<td>" + escapeHtml(user.name) + "</td>" +
      "<td>" + escapeHtml(user.email) + "</td>" +
      "<td>" + escapeHtml(user.role) + "</td>" +
      "<td>" + escapeHtml(user.status) + "</td>" +
      "<td>" + formatDate(user.created_at) + "</td>" +
      "<td>" + formatDate(user.updated_at) + "</td>" +
      "<td></td>";

    const actions = tr.querySelector("td:last-child");

    const editButton = document.createElement("button");
    editButton.className = "inline secondary";
    editButton.textContent = "Editar";
    editButton.onclick = () => fillUserForm(user);

    const deleteButton = document.createElement("button");
    deleteButton.className = "inline danger";
    deleteButton.textContent = "Eliminar";
    deleteButton.onclick = () => deleteUser(user);

    actions.appendChild(editButton);
    actions.appendChild(deleteButton);
    usersTable.appendChild(tr);
  });
}

async function loadDashboard() {
  const me = await api("/api/auth/me");
  currentAdmin.textContent = "Sesion iniciada como: " + me.user.email;

  const dashboard = await api("/api/admin/dashboard");
  renderStats(dashboard.data);

  const users = await api("/api/users");
  usersCache = users.data || [];
  renderUsers(usersCache);

  renderModuleTabs();

  if (activeModuleKey) {
    await renderActiveModule();
  }
}

async function bootstrap() {
  try {
    await loadDashboard();
    setLoggedIn(true);
  } catch (error) {
    setLoggedIn(false);
  }
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideMessage(loginMessage);

  try {
    await api("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: document.getElementById("loginEmail").value,
        password: document.getElementById("loginPassword").value
      })
    });

    await loadDashboard();
    setLoggedIn(true);
  } catch (error) {
    showMessage(loginMessage, error.message);
  }
});

logoutButton.addEventListener("click", async () => {
  try {
    await api("/api/auth/logout", { method: "POST", body: "{}" });
  } catch (error) {}

  setLoggedIn(false);
});

cancelUserEditButton.addEventListener("click", resetUserForm);

userForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideMessage(userMessage);

  const id = editingUserId.value;

  const payload = {
    name: document.getElementById("userName").value,
    email: document.getElementById("userEmail").value,
    role: document.getElementById("userRole").value,
    status: document.getElementById("userStatus").value
  };

  const password = document.getElementById("userPassword").value;

  if (!id || password) {
    payload.password = password;
  }

  try {
    if (id) {
      await api("/api/users/" + id, { method: "PUT", body: JSON.stringify(payload) });
      showMessage(userMessage, "Usuario actualizado correctamente.");
    } else {
      await api("/api/users", { method: "POST", body: JSON.stringify(payload) });
      showMessage(userMessage, "Usuario creado correctamente.");
    }

    resetUserForm();
    await loadDashboard();
  } catch (error) {
    showMessage(userMessage, error.message);
  }
});

async function deleteUser(user) {
  if (!confirm("Eliminar usuario " + user.email + "?")) return;

  try {
    await api("/api/users/" + user.id, { method: "DELETE" });
    await loadDashboard();
  } catch (error) {
    alert(error.message);
  }
}

function renderModuleTabs() {
  moduleTabs.innerHTML = "";

  if (CRUD_MODULES.length === 0) {
    moduleContent.innerHTML = "<p>No hay modulos opcionales instalados.</p>";
    return;
  }

  CRUD_MODULES.forEach((mod) => {
    const button = document.createElement("button");
    button.textContent = mod.label;
    button.className = mod.key === activeModuleKey ? "active" : "";
    button.onclick = async () => {
      activeModuleKey = mod.key;
      renderModuleTabs();
      await renderActiveModule();
    };

    moduleTabs.appendChild(button);
  });
}

function getActiveModule() {
  return CRUD_MODULES.find((mod) => mod.key === activeModuleKey);
}

async function loadRelationOptions(mod) {
  const result = {};

  for (const field of mod.fields || []) {
    if (field.type === "relation" && field.relation) {
      const response = await api(field.relation.routePath);
      result[field.name] = response.data || [];
    }
  }

  return result;
}

function formatRelationValue(field, value, relationOptions) {
  const options = relationOptions[field.name] || [];
  const found = options.find((item) => String(item.id) === String(value));

  if (!found) return value || "";

  return found[field.relation.labelField] || found.name || found.id;
}

function shouldShowFieldInForm(field, isEditing) {
  if (field.readonly) return false;
  if (isEditing && field.editable === false) return false;
  if (!isEditing && field.createable === false) return false;
  return true;
}

function createFieldInput(field, value, relationOptions) {
  let input;

  if (field.type === "textarea") {
    input = document.createElement("textarea");
  } else if (field.type === "select") {
    input = document.createElement("select");

    (field.options || []).forEach((option) => {
      const opt = document.createElement("option");
      opt.value = option;
      opt.textContent = option;
      input.appendChild(opt);
    });
  } else if (field.type === "relation") {
    input = document.createElement("select");

    if (!field.required) {
      const empty = document.createElement("option");
      empty.value = "";
      empty.textContent = "Sin seleccion";
      input.appendChild(empty);
    }

    const options = relationOptions[field.name] || [];

    options.forEach((item) => {
      const opt = document.createElement("option");
      opt.value = item.id;
      opt.textContent = item[field.relation.labelField] || item.name || item.id;
      input.appendChild(opt);
    });
  } else {
    input = document.createElement("input");
    input.type = field.type || "text";
  }

  input.name = field.name;
  input.value = value ?? field.defaultValue ?? "";
  input.required = Boolean(field.required);

  if (field.type === "number" && field.minValue !== undefined && field.minValue !== null) {
    input.min = field.minValue;
  }

  return input;
}

async function renderActiveModule() {
  const mod = getActiveModule();

  if (!mod) {
    moduleContent.innerHTML = "<p>No hay modulo activo.</p>";
    return;
  }

  if (mod.special === "logs") {
    await renderLogsModule(mod);
    return;
  }

  if (mod.special === "clientHistory") {
    renderClientHistoryModule(mod);
    return;
  }

  const relationOptions = await loadRelationOptions(mod);
  const response = await api(mod.routePath);
  const items = response.data || [];
  const editingItem = moduleEditState[mod.key] || null;

  moduleContent.innerHTML = "";

  const title = document.createElement("h3");
  title.textContent = editingItem ? mod.label + " - Editando" : mod.label;
  moduleContent.appendChild(title);

  if (mod.allowCreate || editingItem) {
    const form = document.createElement("form");
    form.className = "module-grid";

    mod.fields.forEach((field) => {
      if (!shouldShowFieldInForm(field, Boolean(editingItem))) return;

      const wrapper = document.createElement("div");
      const label = document.createElement("label");
      label.textContent = field.label;
      wrapper.appendChild(label);
      wrapper.appendChild(createFieldInput(field, editingItem ? editingItem[field.name] : undefined, relationOptions));
      form.appendChild(wrapper);
    });

    const submitWrapper = document.createElement("div");
    const submit = document.createElement("button");
    submit.type = "submit";
    submit.textContent = editingItem ? "Guardar cambios" : "Crear";
    submitWrapper.appendChild(submit);
    form.appendChild(submitWrapper);

    if (editingItem) {
      const cancelWrapper = document.createElement("div");
      const cancel = document.createElement("button");
      cancel.type = "button";
      cancel.className = "secondary";
      cancel.textContent = "Cancelar edicion";
      cancel.onclick = async () => {
        moduleEditState[mod.key] = null;
        await renderActiveModule();
      };
      cancelWrapper.appendChild(cancel);
      form.appendChild(cancelWrapper);
    }

    form.onsubmit = async (event) => {
      event.preventDefault();

      const formData = new FormData(form);
      const payload = {};

      mod.fields.forEach((field) => {
        if (!shouldShowFieldInForm(field, Boolean(editingItem))) return;
        payload[field.name] = formData.get(field.name);
      });

      try {
        if (editingItem) {
          await api(mod.routePath + "/" + editingItem.id, {
            method: "PUT",
            body: JSON.stringify(payload)
          });

          moduleEditState[mod.key] = null;
        } else {
          await api(mod.routePath, {
            method: "POST",
            body: JSON.stringify(payload)
          });
        }

        await renderActiveModule();
      } catch (error) {
        alert(error.message);
      }
    };

    moduleContent.appendChild(form);
  } else {
    const info = document.createElement("p");
    info.className = "muted";
    info.textContent = "Este modulo no permite creacion manual.";
    moduleContent.appendChild(info);
  }

  const wrap = document.createElement("div");
  wrap.className = "table-wrap";

  const table = document.createElement("table");
  const thead = document.createElement("thead");
  const tbody = document.createElement("tbody");

  const createdByHeader = mod.hideCreatedBy ? "" : "<th>Creado por</th>";

  thead.innerHTML =
    "<tr><th>ID</th>" +
    mod.fields.map((field) => "<th>" + escapeHtml(field.label) + "</th>").join("") +
    createdByHeader +
    "<th>Creado</th><th>Actualizado</th><th>Acciones</th></tr>";

  items.forEach((item) => {
    const tr = document.createElement("tr");

    const createdByCell = mod.hideCreatedBy ? "" : "<td>" + escapeHtml(formatUser(item.created_by)) + "</td>";

    tr.innerHTML =
      "<td><span class='mono'>" + escapeHtml(item.id) + "</span></td>" +
      mod.fields.map((field) => {
        const value = field.type === "relation"
          ? formatRelationValue(field, item[field.name], relationOptions)
          : item[field.name];

        return "<td>" + escapeHtml(value) + "</td>";
      }).join("") +
      createdByCell +
      "<td>" + formatDate(item.created_at) + "</td>" +
      "<td>" + formatDate(item.updated_at) + "</td>" +
      "<td></td>";

    const actions = tr.querySelector("td:last-child");

    if (mod.allowUpdate) {
      const editButton = document.createElement("button");
      editButton.className = "inline secondary";
      editButton.textContent = "Editar";
      editButton.onclick = async () => {
        moduleEditState[mod.key] = item;
        await renderActiveModule();
      };
      actions.appendChild(editButton);
    }

    if (Array.isArray(mod.actions)) {
      for (const action of mod.actions) {
        if (action.key === "convert_to_order") {
          const actionButton = document.createElement("button");
          actionButton.className = "inline action";
          actionButton.textContent = action.label;
          actionButton.onclick = async () => {
            if (!confirm("Convertir este carrito en orden?")) return;

            try {
              await api(mod.routePath + "/" + item.id + "/" + action.routeSuffix, {
                method: action.method || "POST",
                body: "{}"
              });

              await loadDashboard();
            } catch (error) {
              alert(error.message);
            }
          };

          actions.appendChild(actionButton);
        }
      }
    }

    if (mod.allowDelete) {
      const deleteButton = document.createElement("button");
      deleteButton.className = "inline danger";
      deleteButton.textContent = "Eliminar";
      deleteButton.onclick = () => deleteModuleItem(mod, item);
      actions.appendChild(deleteButton);
    }

    tbody.appendChild(tr);
  });

  table.appendChild(thead);
  table.appendChild(tbody);
  wrap.appendChild(table);
  moduleContent.appendChild(wrap);
}

async function renderLogsModule(mod) {
  const offset = logPage * LOG_LIMIT;
  const response = await api(mod.routePath + "?limit=" + LOG_LIMIT + "&offset=" + offset);
  const items = response.data || [];

  moduleContent.innerHTML = "";

  const title = document.createElement("h3");
  title.textContent = "Logs";
  moduleContent.appendChild(title);

  const pagination = document.createElement("div");
  pagination.className = "pagination";

  const prev = document.createElement("button");
  prev.className = "secondary";
  prev.textContent = "Anterior";
  prev.disabled = logPage === 0;
  prev.onclick = async () => {
    logPage = Math.max(0, logPage - 1);
    await renderLogsModule(mod);
  };

  const current = document.createElement("span");
  current.className = "muted";
  current.textContent = "Pagina " + (logPage + 1) + " - 50 movimientos";

  const next = document.createElement("button");
  next.className = "secondary";
  next.textContent = "Siguiente";
  next.disabled = items.length < LOG_LIMIT;
  next.onclick = async () => {
    logPage += 1;
    await renderLogsModule(mod);
  };

  pagination.appendChild(prev);
  pagination.appendChild(current);
  pagination.appendChild(next);
  moduleContent.appendChild(pagination);

  const wrap = document.createElement("div");
  wrap.className = "table-wrap";

  const table = document.createElement("table");
  const thead = document.createElement("thead");
  const tbody = document.createElement("tbody");

  thead.innerHTML = "<tr><th>ID</th><th>Fecha</th><th>Usuario</th><th>Accion</th><th>Entidad</th><th>ID entidad</th><th>Relaciones</th></tr>";

  items.forEach((item) => {
    const tr = document.createElement("tr");
    const detailsId = "log-rel-" + item.id;

    tr.innerHTML =
      "<td><span class='mono'>" + escapeHtml(item.id) + "</span></td>" +
      "<td>" + formatDate(item.created_at) + "</td>" +
      "<td>" + escapeHtml(formatUser(item.user_id)) + "</td>" +
      "<td>" + escapeHtml(item.action) + "</td>" +
      "<td>" + escapeHtml(item.entity) + "</td>" +
      "<td><span class='mono'>" + escapeHtml(item.entity_id) + "</span></td>" +
      "<td><button class='inline light' data-target='" + detailsId + "'>&gt;</button><pre id='" + detailsId + "' class='compact-json'>" + escapeHtml(JSON.stringify({ relations: item.relations, metadata: item.metadata }, null, 2)) + "</pre></td>";

    tbody.appendChild(tr);
  });

  table.appendChild(thead);
  table.appendChild(tbody);
  wrap.appendChild(table);
  moduleContent.appendChild(wrap);

  moduleContent.querySelectorAll("button[data-target]").forEach((button) => {
    button.onclick = () => {
      const el = document.getElementById(button.dataset.target);
      el.classList.toggle("open");
    };
  });
}

function renderClientHistoryModule(mod) {
  moduleContent.innerHTML = "";

  const title = document.createElement("h3");
  title.textContent = "Vista por cliente";
  moduleContent.appendChild(title);

  const form = document.createElement("form");
  form.className = "module-grid";

  form.innerHTML =
    "<div><label>ID cliente</label><input name='client_id' type='number' required /></div>" +
    "<div><button type='submit'>Buscar historial</button></div>";

  const result = document.createElement("div");
  result.id = "clientHistoryResult";

  form.onsubmit = async (event) => {
    event.preventDefault();

    const formData = new FormData(form);
    const clientId = formData.get("client_id");

    try {
      const response = await api(mod.routePath + "/" + clientId);
      renderClientHistoryResult(result, response.data);
    } catch (error) {
      alert(error.message);
    }
  };

  moduleContent.appendChild(form);
  moduleContent.appendChild(result);
}

function renderClientHistoryResult(container, data) {
  const customer = data.customer;

  if (!customer) {
    container.innerHTML = "<div class='message'>Cliente no encontrado.</div>";
    return;
  }

  container.innerHTML = "";

  const box = document.createElement("div");
  box.className = "history-box";
  box.innerHTML =
    "<h3>Cliente #" + escapeHtml(customer.id) + "</h3>" +
    "<p><strong>" + escapeHtml(customer.name) + "</strong></p>" +
    "<p class='muted'>" + escapeHtml(customer.email || "") + " " + escapeHtml(customer.phone || "") + "</p>";

  container.appendChild(box);

  renderHistoryTable(container, "Ordenes", data.orders || []);
  renderHistoryTable(container, "Items de orden", data.orderItems || []);
  renderHistoryTable(container, "Pagos", data.payments || []);
  renderHistoryTable(container, "Ventas", data.sales || []);
  renderHistoryTable(container, "Documentos", data.documents || []);
}

function renderHistoryTable(container, title, rows) {
  const box = document.createElement("div");
  box.className = "history-box";

  const keys = rows[0] ? Object.keys(rows[0]) : [];

  box.innerHTML = "<h3>" + escapeHtml(title) + "</h3>";

  if (rows.length === 0) {
    box.innerHTML += "<p class='muted'>Sin registros.</p>";
    container.appendChild(box);
    return;
  }

  const wrap = document.createElement("div");
  wrap.className = "table-wrap";

  const table = document.createElement("table");
  table.innerHTML =
    "<thead><tr>" + keys.map((key) => "<th>" + escapeHtml(key) + "</th>").join("") + "</tr></thead>" +
    "<tbody>" +
    rows.map((row) => "<tr>" + keys.map((key) => "<td>" + escapeHtml(row[key]) + "</td>").join("") + "</tr>").join("") +
    "</tbody>";

  wrap.appendChild(table);
  box.appendChild(wrap);
  container.appendChild(box);
}

async function deleteModuleItem(mod, item) {
  if (!confirm("Eliminar registro ID " + item.id + "?")) return;

  try {
    await api(mod.routePath + "/" + item.id, {
      method: "DELETE"
    });

    await renderActiveModule();
  } catch (error) {
    alert(error.message);
  }
}

bootstrap();
*/});
}

function frontendFiles(projectName) {
  return {
    "package.json": JSON.stringify(
      {
        name: projectName,
        version: "1.0.0",
        private: true,
        scripts: {
          dev: "vite",
          build: "vite build",
          preview: "vite preview"
        },
        dependencies: {
          "@vitejs/plugin-react": "^4.3.4",
          vite: "^5.4.11",
          react: "^18.3.1",
          "react-dom": "^18.3.1"
        },
        devDependencies: {}
      },
      null,
      2
    ),

    "index.html": fileText(function () {/*
<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>__PROJECT_NAME__</title>
  </head>
  <body>
    <div id="root">
      <h1>__PROJECT_NAME__</h1>
      <p>Frontend minimo generado.</p>
    </div>
    <script type="module" src="/src/main.js"></script>
  </body>
</html>
*/}, {
      PROJECT_NAME: projectName
    }),

    "src/main.js": "console.log(\"Frontend running\");\n"
  };
}

app.post("/api/generate", async (req, res) => {
  try {
    const projectName = sanitizeProjectName(req.body.projectName);
    const type = req.body.type;
    const selectedModules = Array.isArray(req.body.selectedModules)
      ? req.body.selectedModules
      : [];
    const includeUsersCrud = req.body.includeUsersCrud !== false;
    const includeTests = req.body.includeTests !== false;

    if (!projectName) {
      return res.status(400).json({
        ok: false,
        error: "PROJECT_NAME_REQUIRED"
      });
    }

    if (!["frontend", "backend", "fullstack"].includes(type)) {
      return res.status(400).json({
        ok: false,
        error: "INVALID_PROJECT_TYPE"
      });
    }

    const projectDir = path.resolve(GENERATED_ROOT, projectName);

    if (!projectDir.startsWith(GENERATED_ROOT + path.sep)) {
      return res.status(400).json({
        ok: false,
        error: "INVALID_PROJECT_PATH"
      });
    }

 const postgres = normalizePostgresConfig(req.body.postgres);
const admin = normalizeAdminConfig(req.body.admin);
const crudModules = getSelectedCrudModules(selectedModules, includeUsersCrud);
    let files = {};

    if (type === "backend") {
files = backendFiles(projectName, postgres, admin, selectedModules, includeUsersCrud, includeTests);    }

    if (type === "frontend") {
      files = frontendFiles(projectName);
    }

    if (type === "fullstack") {
      files = {
        "package.json": JSON.stringify(
          {
            name: projectName,
            version: "1.0.0",
            private: true,
            workspaces: ["apps/*"],
            scripts: {
              dev: "npm run dev --workspace=apps/backend",
              start: "npm run start --workspace=apps/backend",
              setup: "npm run setup --workspace=apps/backend",
              "kill:db": "npm run kill:db --workspace=apps/backend"
            }
          },
          null,
          2
        ),

        "README.md": `# ${projectName}

Proyecto fullstack minimo generado.

## Backend

cd apps/backend
npm install
npm run setup
npm run dev

## Eliminar base de datos local

cd apps/backend
npm run kill:db
`,

...addPrefix("apps/backend", backendFiles(projectName + "-backend", postgres, admin, selectedModules, includeUsersCrud, includeTests)),        ...addPrefix("apps/frontend", frontendFiles(projectName + "-frontend"))
      };
    }

    await fs.rm(projectDir, { recursive: true, force: true });
    await fs.mkdir(projectDir, { recursive: true });
    await writeFiles(projectDir, files);

    res.json({
      ok: true,
      projectName,
      type,
      database: type === "backend" || type === "fullstack"
        ? {
            name: toDatabaseName(projectName),
            willBeCreatedOrPatchedOnSetup: true
          }
        : null,
      usersCrud: includeUsersCrud,
      tests: includeTests,
      modules: crudModules.map((mod) => ({
        key: mod.key,
        label: mod.label,
        route: "/api" + mod.routePath,
        table: mod.tableName || null,
        dependsOn: mod.dependsOn || [],
        anyDependsOn: mod.anyDependsOn || []
      })),
      outputDir: projectDir,
      files: Object.keys(files).sort()
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      error: error.message || "GENERATOR_ERROR"
    });
  }
});

app.listen(PORT, () => {
  console.log("Generator running on http://localhost:" + PORT);
});
