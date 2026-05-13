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
    autoSelects: ["cart_items", "orders", "order_items", "payments"],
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
    dependsOn: ["customers", "carts", "cart_items"],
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
      { name: "expense_type", label: "Tipo gasto", type: "select", sql: "VARCHAR(50) NOT NULL DEFAULT 'gasto_informal'", options: ["compra_con_factura", "compra_con_boleta", "gasto_informal", "pago_honorarios", "sueldo", "otro"], defaultValue: "gasto_informal", required: true },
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

module.exports = {
  OPTIONAL_CRUD_MODULES,
  SYSTEM_CRUD_MODULES
};
