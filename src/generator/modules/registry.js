const OPTIONAL_CRUD_MODULES = {
  business_settings: {
    key: "business_settings",
    label: "Configuracion del negocio",
    tableName: "business_settings",
    routePath: "/business-settings",
    dependsOn: [],
    labelField: "business_name",
    idSql: "id BIGSERIAL PRIMARY KEY",
    allowCreate: true,
    allowUpdate: true,
    allowDelete: false,
    fields: [
      { name: "business_name", label: "Nombre del negocio", type: "text", sql: "VARCHAR(180) NOT NULL", required: true },
      { name: "tax_id", label: "RUT o ID fiscal", type: "text", sql: "VARCHAR(80)" },
      { name: "email", label: "Email", type: "email", sql: "VARCHAR(180)" },
      { name: "phone", label: "Telefono", type: "text", sql: "VARCHAR(60)" },
      { name: "address", label: "Direccion", type: "textarea", sql: "TEXT" },
      { name: "currency", label: "Moneda", type: "select", sql: "VARCHAR(12) NOT NULL DEFAULT 'CLP'", options: ["CLP", "USD", "EUR"], defaultValue: "CLP", required: true },
      { name: "tax_rate", label: "IVA %", type: "number", sql: "INTEGER NOT NULL DEFAULT 19", defaultValue: 19, required: true, minValue: 0 },
      { name: "logo_url", label: "URL del logo", type: "text", sql: "TEXT" }
    ]
  },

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
      { name: "company_name", label: "Empresa", type: "text", sql: "VARCHAR(160)" },
      { name: "tax_id", label: "RUT o ID fiscal", type: "text", sql: "VARCHAR(80)" },
      { name: "email", label: "Email", type: "email", sql: "VARCHAR(180) NOT NULL", required: true },
      { name: "phone", label: "Telefono", type: "text", sql: "VARCHAR(60) NOT NULL", required: true },
      { name: "address", label: "Direccion", type: "textarea", sql: "TEXT" },
      { name: "city", label: "Ciudad", type: "text", sql: "VARCHAR(120)" },
      { name: "region", label: "Region", type: "text", sql: "VARCHAR(120)" },
      { name: "country", label: "Pais", type: "text", sql: "VARCHAR(120) NOT NULL DEFAULT 'Chile'", defaultValue: "Chile" },
      { name: "notes", label: "Notas", type: "textarea", sql: "TEXT" },
      { name: "source", label: "Origen", type: "select", sql: "VARCHAR(40) NOT NULL DEFAULT 'manual'", options: ["manual", "web", "referido", "campana", "otro"], defaultValue: "manual" },
      { name: "status", label: "Estado", type: "select", sql: "VARCHAR(30) NOT NULL DEFAULT 'activo'", options: ["activo", "inactivo"], defaultValue: "activo" }
    ]
  },

  categories: {
    key: "categories",
    label: "Categorias",
    tableName: "categories",
    routePath: "/categories",
    dependsOn: [],
    labelField: "name",
    idSql: "id BIGSERIAL PRIMARY KEY",
    allowCreate: true,
    allowUpdate: true,
    allowDelete: true,
    fields: [
      { name: "name", label: "Nombre", type: "text", sql: "VARCHAR(140) NOT NULL", required: true },
      { name: "type", label: "Uso de la categoria", type: "select", sql: "VARCHAR(20) NOT NULL DEFAULT 'product'", options: ["product", "service", "expense", "both"], defaultValue: "product", required: true },
      { name: "status", label: "Estado", type: "select", sql: "VARCHAR(30) NOT NULL DEFAULT 'activo'", options: ["activo", "inactivo"], defaultValue: "activo" }
    ]
  },

  payment_methods: {
    key: "payment_methods",
    label: "Medios de pago",
    tableName: "payment_methods",
    routePath: "/payment-methods",
    dependsOn: [],
    labelField: "name",
    idSql: "id BIGSERIAL PRIMARY KEY",
    allowCreate: true,
    allowUpdate: true,
    allowDelete: true,
    fields: [
      { name: "name", label: "Nombre", type: "text", sql: "VARCHAR(140) NOT NULL", required: true },
      { name: "type", label: "Tipo", type: "select", sql: "VARCHAR(30) NOT NULL DEFAULT 'manual'", options: ["manual", "transferencia", "efectivo", "tarjeta", "pasarela"], defaultValue: "manual", required: true },
      { name: "status", label: "Estado", type: "select", sql: "VARCHAR(30) NOT NULL DEFAULT 'activo'", options: ["activo", "inactivo"], defaultValue: "activo" }
    ]
  },

  communications: {
    key: "communications",
    label: "Comunicaciones",
    tableName: "communications",
    routePath: "/communications",
    dependsOn: [],
    labelField: "subject",
    idSql: "id BIGSERIAL PRIMARY KEY",
    allowCreate: true,
    allowUpdate: true,
    allowDelete: true,
    fields: [
      {
        name: "customer_id",
        label: "Cliente",
        type: "relation",
        sql: "BIGINT NOT NULL",
        required: true,
        references: { table: "customers", column: "id", onDelete: "CASCADE" },
        relation: { moduleKey: "customers", labelField: "name" }
      },
      {
        name: "order_id",
        label: "Orden",
        type: "relation",
        sql: "BIGINT",
        optionalRelation: true,
        references: { table: "orders", column: "id", onDelete: "SET NULL" },
        relation: { moduleKey: "orders", labelField: "order_number" }
      },
      { name: "channel", label: "Canal", type: "select", sql: "VARCHAR(30) NOT NULL DEFAULT 'email'", options: ["email", "whatsapp", "phone", "internal_note"], defaultValue: "email", required: true },
      { name: "subject", label: "Asunto", type: "text", sql: "VARCHAR(180)" },
      { name: "message", label: "Mensaje", type: "textarea", sql: "TEXT NOT NULL", required: true },
      { name: "status", label: "Estado", type: "select", sql: "VARCHAR(30) NOT NULL DEFAULT 'pendiente'", options: ["pendiente", "enviado", "fallido", "archivado"], defaultValue: "pendiente" },
      { name: "sent_at", label: "Fecha envio", type: "date", sql: "DATE" }
    ]
  },

  orders: {
    key: "orders",
    label: "Ordenes",
    tableName: "orders",
    routePath: "/orders",
    dependsOn: ["customers"],
    labelField: "order_number",
    idSql: "id BIGSERIAL PRIMARY KEY",
    allowCreate: true,
    allowUpdate: true,
    allowDelete: false,
    hideCreatedBy: true,
    listView: "v_order_summary",
    fields: [
      {
        name: "quote_id",
        label: "Cotizacion origen",
        type: "relation",
        sql: "BIGINT",
        optionalRelation: true,
        references: { table: "quotes", column: "id", onDelete: "SET NULL" },
        relation: { moduleKey: "quotes", labelField: "id" }
      },
      {
        name: "cart_id",
        label: "Carrito origen",
        type: "relation",
        sql: "BIGINT",
        optionalRelation: true,
        references: { table: "carts", column: "id", onDelete: "SET NULL" },
        relation: { moduleKey: "carts", labelField: "id" }
      },
      {
        name: "customer_id",
        label: "Cliente",
        type: "relation",
        sql: "BIGINT NOT NULL",
        required: true,
        references: { table: "customers", column: "id", onDelete: "RESTRICT" },
        relation: { moduleKey: "customers", labelField: "name" }
      },
      { name: "order_number", label: "Numero orden", type: "text", sql: "VARCHAR(80) NOT NULL UNIQUE", required: true },
      { name: "status", label: "Estado", type: "select", sql: "VARCHAR(30) NOT NULL DEFAULT 'pendiente'", options: ["pendiente", "confirmada", "completada", "cancelada"], defaultValue: "pendiente" },
      { name: "currency", label: "Moneda", type: "select", sql: "VARCHAR(12) NOT NULL DEFAULT 'CLP'", options: ["CLP", "USD", "EUR"], defaultValue: "CLP", required: true },
      { name: "tax_rate", label: "IVA % snapshot", type: "number", sql: "INTEGER NOT NULL DEFAULT 0", defaultValue: 0, required: true },
      { name: "subtotal_net_snapshot", label: "Subtotal neto", type: "number", sql: "INTEGER NOT NULL DEFAULT 0", defaultValue: 0, required: true },
      { name: "tax_amount_snapshot", label: "Monto IVA", type: "number", sql: "INTEGER NOT NULL DEFAULT 0", defaultValue: 0, required: true },
      { name: "total_gross_snapshot", label: "Total bruto", type: "number", sql: "INTEGER NOT NULL DEFAULT 0", defaultValue: 0, required: true },
      { name: "notes", label: "Notas", type: "textarea", sql: "TEXT" },
      { name: "cancelled_at", label: "Fecha cancelacion", type: "date", sql: "DATE" },
      { name: "completed_at", label: "Fecha completada", type: "date", sql: "DATE" },
      { name: "item_count", label: "Items", type: "number", sql: "INTEGER", readonly: true, virtual: true },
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
      "unit_price_net_snapshot >= 0",
      "tax_rate_snapshot >= 0",
      "tax_amount_snapshot >= 0",
      "line_total_gross_snapshot >= 0"
    ],
    fields: [
      {
        name: "order_id",
        label: "Orden",
        type: "relation",
        sql: "BIGINT NOT NULL",
        required: true,
        references: { table: "orders", column: "id", onDelete: "CASCADE" },
        relation: { moduleKey: "orders", labelField: "order_number" }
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
      { name: "tax_rate_snapshot", label: "IVA %", type: "number", sql: "INTEGER NOT NULL DEFAULT 0", defaultValue: 0, required: true },
      { name: "tax_amount_snapshot", label: "Monto IVA", type: "number", sql: "INTEGER NOT NULL DEFAULT 0", defaultValue: 0, required: true },
      { name: "line_total_net", label: "Subtotal neto", type: "number", sql: "INTEGER GENERATED ALWAYS AS (quantity * unit_price_net_snapshot) STORED", readonly: true },
      { name: "line_total_gross_snapshot", label: "Total bruto", type: "number", sql: "INTEGER NOT NULL DEFAULT 0", defaultValue: 0, required: true }
    ]
  },

  payments: {
    key: "payments",
    label: "Pagos",
    tableName: "payments",
    routePath: "/payments",
    dependsOn: ["orders", "payment_methods"],
    labelField: "id",
    idSql: "id BIGSERIAL PRIMARY KEY",
    allowCreate: true,
    allowUpdate: false,
    allowDelete: true,
    autoFields: [
      { targetField: "customer_id", sourceRelationField: "order_id", sourceTable: "orders", sourceColumn: "customer_id" },
      { targetField: "currency", sourceRelationField: "order_id", sourceTable: "orders", sourceColumn: "currency" }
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
        relation: { moduleKey: "orders", labelField: "order_number" }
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
      {
        name: "payment_method_id",
        label: "Medio de pago",
        type: "relation",
        sql: "BIGINT NOT NULL",
        required: true,
        references: { table: "payment_methods", column: "id", onDelete: "RESTRICT" },
        relation: { moduleKey: "payment_methods", labelField: "name" }
      },
      { name: "reference", label: "Referencia", type: "text", sql: "VARCHAR(120)" },
      { name: "amount", label: "Monto pagado", type: "number", sql: "INTEGER NOT NULL", required: true, minValue: 1, editable: false },
      { name: "currency", label: "Moneda", type: "text", sql: "VARCHAR(12) NOT NULL DEFAULT 'CLP'", readonly: true },
      { name: "transaction_id", label: "ID transaccion", type: "text", sql: "VARCHAR(120)" },
      { name: "provider", label: "Proveedor", type: "text", sql: "VARCHAR(120)" },
      { name: "status", label: "Estado", type: "select", sql: "VARCHAR(30) NOT NULL DEFAULT 'pendiente'", options: ["pendiente", "pagado", "fallido", "reembolsado"], defaultValue: "pendiente" },
      { name: "paid_at", label: "Fecha pago", type: "date", sql: "DATE NOT NULL", required: true },
      { name: "confirmed_at", label: "Fecha confirmacion", type: "date", sql: "DATE" },
      { name: "cancelled_at", label: "Fecha cancelacion", type: "date", sql: "DATE" },
      { name: "metadata", label: "Datos extra", type: "json", sql: "JSONB NOT NULL DEFAULT '{}'::jsonb", defaultValue: {} }
    ]
  },

  sales_documents: {
    key: "sales_documents",
    label: "Documentos de venta",
    tableName: "sales_documents",
    routePath: "/sales-documents",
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
        relation: { moduleKey: "orders", labelField: "order_number" }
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
      { name: "document_type", label: "Tipo documento", type: "select", sql: "VARCHAR(30) NOT NULL DEFAULT 'boleta'", options: ["boleta", "factura", "nota_credito"], defaultValue: "boleta" },
      { name: "folio_number", label: "Folio", type: "text", sql: "VARCHAR(80) NOT NULL UNIQUE", required: true },
      { name: "status", label: "Estado", type: "select", sql: "VARCHAR(30) NOT NULL DEFAULT 'borrador'", options: ["borrador", "emitida", "pagada", "anulada"], defaultValue: "borrador" },
      { name: "issued_at", label: "Fecha emision", type: "date", sql: "DATE" },
      { name: "tax_rate", label: "IVA %", type: "number", sql: "INTEGER NOT NULL DEFAULT 0" },
      { name: "net_amount", label: "Monto neto", type: "number", sql: "INTEGER NOT NULL DEFAULT 0" },
      { name: "tax_amount", label: "Monto IVA", type: "number", sql: "INTEGER NOT NULL DEFAULT 0" },
      { name: "gross_amount", label: "Monto bruto", type: "number", sql: "INTEGER NOT NULL DEFAULT 0" },
      { name: "external_document_id", label: "ID externo", type: "text", sql: "VARCHAR(120)" },
      { name: "document_url", label: "URL del documento", type: "text", sql: "TEXT" },
      { name: "notes", label: "Notas", type: "textarea", sql: "TEXT" }
    ]
  },

  quotes: {
    key: "quotes",
    label: "Cotizaciones",
    tableName: "quotes",
    routePath: "/quotes",
    dependsOn: ["customers"],
    labelField: "id",
    idSql: "id BIGSERIAL PRIMARY KEY",
    allowCreate: true,
    allowUpdate: true,
    allowDelete: true,
    hideCreatedBy: true,
    fields: [
      {
        name: "customer_id",
        label: "Cliente",
        type: "relation",
        sql: "BIGINT NOT NULL",
        required: true,
        references: { table: "customers", column: "id", onDelete: "CASCADE" },
        relation: { moduleKey: "customers", labelField: "name" }
      },
      { name: "status", label: "Estado", type: "select", sql: "VARCHAR(30) NOT NULL DEFAULT 'borrador'", options: ["borrador", "enviada", "aceptada", "convertida", "expirada", "cancelada"], defaultValue: "borrador" },
      { name: "currency", label: "Moneda", type: "select", sql: "VARCHAR(12) NOT NULL DEFAULT 'CLP'", options: ["CLP", "USD", "EUR"], defaultValue: "CLP", required: true },
      { name: "tax_rate", label: "IVA %", type: "number", sql: "INTEGER NOT NULL DEFAULT 19", defaultValue: 19, required: true, minValue: 0 },
      { name: "valid_until", label: "Valida hasta", type: "date", sql: "DATE" },
      { name: "notes", label: "Notas", type: "textarea", sql: "TEXT" }
    ]
  },

  quote_items: {
    key: "quote_items",
    label: "Items de cotizacion",
    tableName: "quote_items",
    routePath: "/quote-items",
    dependsOn: ["quotes"],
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
        name: "quote_id",
        label: "Cotizacion",
        type: "relation",
        sql: "BIGINT NOT NULL",
        required: true,
        references: { table: "quotes", column: "id", onDelete: "CASCADE" },
        relation: { moduleKey: "quotes", labelField: "id" }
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
      { name: "expires_at", label: "Expira", type: "date", sql: "DATE" },
      { name: "currency", label: "Moneda", type: "select", sql: "VARCHAR(12) NOT NULL DEFAULT 'CLP'", options: ["CLP", "USD", "EUR"], defaultValue: "CLP", required: true },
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
      { name: "source_type", label: "Tipo origen", type: "text", sql: "VARCHAR(40)" },
      { name: "source_id", label: "ID origen", type: "text", sql: "VARCHAR(80)" },
      { name: "description", label: "Descripcion", type: "text", sql: "VARCHAR(180)" },
      { name: "notes", label: "Notas", type: "textarea", sql: "TEXT" },
      { name: "quantity", label: "Cantidad", type: "number", sql: "INTEGER NOT NULL DEFAULT 1", defaultValue: 1, required: true },
      { name: "unit_price_net_snapshot", label: "Precio unitario neto", type: "number", sql: "INTEGER NOT NULL DEFAULT 0", readonly: true },
      { name: "line_total_net", label: "Subtotal item", type: "number", sql: "INTEGER GENERATED ALWAYS AS (quantity * unit_price_net_snapshot) STORED", readonly: true }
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
    tableChecks: ["price_net >= 0", "price_gross >= 0", "cost_net >= 0", "stock >= 0", "min_stock >= 0"],
    fields: [
      {
        name: "category_id",
        label: "Categoria",
        type: "relation",
        sql: "BIGINT",
        references: { table: "categories", column: "id", onDelete: "SET NULL" },
        relation: { moduleKey: "categories", labelField: "name" }
      },
      { name: "sku", label: "SKU", type: "text", sql: "VARCHAR(80) UNIQUE" },
      { name: "name", label: "Nombre", type: "text", sql: "VARCHAR(160) NOT NULL", required: true },
      { name: "description", label: "Descripcion", type: "textarea", sql: "TEXT" },
      { name: "cost_net", label: "Costo neto", type: "number", sql: "INTEGER NOT NULL DEFAULT 0", defaultValue: 0 },
      { name: "price_net", label: "Precio neto", type: "number", sql: "INTEGER NOT NULL DEFAULT 0", defaultValue: 0 },
      { name: "price_gross", label: "Precio bruto", type: "number", sql: "INTEGER NOT NULL DEFAULT 0", defaultValue: 0 },
      { name: "taxable", label: "Afecto IVA", type: "select", sql: "BOOLEAN NOT NULL DEFAULT true", options: ["true", "false"], defaultValue: "true" },
      { name: "min_stock", label: "Stock minimo", type: "number", sql: "INTEGER NOT NULL DEFAULT 0", defaultValue: 0 },
      { name: "stock", label: "Stock actual", type: "number", sql: "INTEGER NOT NULL DEFAULT 0", defaultValue: 0 },
      { name: "unit", label: "Unidad", type: "select", sql: "VARCHAR(20) NOT NULL DEFAULT 'unidad'", options: ["unidad", "kg", "hora", "servicio"], defaultValue: "unidad" },
      { name: "status", label: "Estado", type: "select", sql: "VARCHAR(30) NOT NULL DEFAULT 'activo'", options: ["activo", "inactivo"], defaultValue: "activo" }
    ]
  },

  suppliers: {
    key: "suppliers",
    label: "Proveedores",
    tableName: "suppliers",
    routePath: "/suppliers",
    dependsOn: [],
    labelField: "name",
    idSql: "id BIGSERIAL PRIMARY KEY",
    allowCreate: true,
    allowUpdate: true,
    allowDelete: true,
    fields: [
      { name: "name", label: "Nombre", type: "text", sql: "VARCHAR(160) NOT NULL", required: true },
      { name: "tax_id", label: "RUT / tax ID", type: "text", sql: "VARCHAR(80)" },
      { name: "email", label: "Email", type: "email", sql: "VARCHAR(180)" },
      { name: "phone", label: "Telefono", type: "text", sql: "VARCHAR(60)" },
      { name: "address", label: "Direccion", type: "textarea", sql: "TEXT" },
      { name: "status", label: "Estado", type: "select", sql: "VARCHAR(30) NOT NULL DEFAULT 'activo'", options: ["activo", "inactivo"], defaultValue: "activo" }
    ]
  },

  purchases: {
    key: "purchases",
    label: "Compras",
    tableName: "purchases",
    routePath: "/purchases",
    dependsOn: ["suppliers"],
    labelField: "description",
    idSql: "id BIGSERIAL PRIMARY KEY",
    allowCreate: true,
    allowUpdate: true,
    allowDelete: true,
    tableChecks: ["amount > 0", "tax_amount >= 0", "total_gross >= 0"],
    fields: [
      {
        name: "supplier_id",
        label: "Proveedor",
        type: "relation",
        sql: "BIGINT NOT NULL",
        required: true,
        references: { table: "suppliers", column: "id", onDelete: "RESTRICT" },
        relation: { moduleKey: "suppliers", labelField: "name" }
      },
      {
        name: "product_id",
        label: "Producto",
        type: "relation",
        sql: "BIGINT",
        references: { table: "products", column: "id", onDelete: "SET NULL" },
        relation: { moduleKey: "products", labelField: "name" }
      },
      { name: "document_type", label: "Tipo compra", type: "select", sql: "VARCHAR(40) NOT NULL DEFAULT 'compra_informal'", options: ["factura_compra", "boleta_consumo", "compra_informal"], defaultValue: "compra_informal", required: true },
      { name: "folio_number", label: "Folio / numero", type: "text", sql: "VARCHAR(80)" },
      { name: "description", label: "Descripcion", type: "text", sql: "VARCHAR(220) NOT NULL", required: true },
      { name: "quantity", label: "Cantidad", type: "number", sql: "INTEGER NOT NULL DEFAULT 1", defaultValue: 1, required: true, minValue: 1 },
      { name: "amount", label: "Monto neto", type: "number", sql: "INTEGER NOT NULL", required: true, minValue: 1 },
      { name: "tax_amount", label: "Monto IVA", type: "number", sql: "INTEGER NOT NULL DEFAULT 0", defaultValue: 0 },
      { name: "total_gross", label: "Monto bruto", type: "number", sql: "INTEGER NOT NULL DEFAULT 0", defaultValue: 0 },
      { name: "purchased_at", label: "Fecha compra", type: "date", sql: "DATE NOT NULL", required: true },
      { name: "document_url", label: "URL respaldo", type: "text", sql: "TEXT" },
      { name: "payment_method", label: "Medio de pago", type: "select", sql: "VARCHAR(40) NOT NULL DEFAULT 'manual'", options: ["manual", "efectivo", "transferencia", "tarjeta", "otro"], defaultValue: "manual" },
      { name: "notes", label: "Notas", type: "textarea", sql: "TEXT" }
    ]
  },

  inventory_movements: {
    key: "inventory_movements",
    label: "Movimientos de inventario",
    tableName: "inventory_movements",
    routePath: "/inventory-movements",
    dependsOn: ["products"],
    labelField: "id",
    idSql: "id BIGSERIAL PRIMARY KEY",
    allowCreate: true,
    allowUpdate: false,
    allowDelete: false,
    tableChecks: ["quantity > 0"],
    fields: [
      {
        name: "product_id",
        label: "Producto",
        type: "relation",
        sql: "BIGINT NOT NULL",
        required: true,
        references: { table: "products", column: "id", onDelete: "CASCADE" },
        relation: { moduleKey: "products", labelField: "name" }
      },
      { name: "movement_type", label: "Tipo movimiento", type: "select", sql: "VARCHAR(20) NOT NULL DEFAULT 'entrada'", options: ["entrada", "salida", "ajuste", "devolucion"], defaultValue: "entrada", required: true },
      { name: "quantity", label: "Cantidad", type: "number", sql: "INTEGER NOT NULL", required: true, minValue: 1 },
      { name: "reason", label: "Motivo", type: "text", sql: "VARCHAR(180)" },
      { name: "reference_type", label: "Tipo referencia", type: "text", sql: "VARCHAR(60)" },
      { name: "reference_id", label: "ID referencia", type: "text", sql: "VARCHAR(80)" }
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
    tableChecks: ["base_price_net >= 0", "cost_net >= 0", "duration_minutes >= 0"],
    fields: [
      {
        name: "category_id",
        label: "Categoria",
        type: "relation",
        sql: "BIGINT",
        references: { table: "categories", column: "id", onDelete: "SET NULL" },
        relation: { moduleKey: "categories", labelField: "name" }
      },
      { name: "name", label: "Nombre", type: "text", sql: "VARCHAR(160) NOT NULL", required: true },
      { name: "description", label: "Descripcion", type: "textarea", sql: "TEXT" },
      { name: "cost_net", label: "Costo neto", type: "number", sql: "INTEGER NOT NULL DEFAULT 0", defaultValue: 0 },
      { name: "base_price_net", label: "Precio base neto", type: "number", sql: "INTEGER NOT NULL DEFAULT 0", defaultValue: 0 },
      { name: "duration_minutes", label: "Duracion minutos", type: "number", sql: "INTEGER NOT NULL DEFAULT 0", defaultValue: 0 },
      { name: "taxable", label: "Afecto IVA", type: "select", sql: "BOOLEAN NOT NULL DEFAULT true", options: ["true", "false"], defaultValue: "true" },
      { name: "unit", label: "Unidad", type: "select", sql: "VARCHAR(20) NOT NULL DEFAULT 'servicio'", options: ["servicio", "hora", "sesion"], defaultValue: "servicio" },
      { name: "status", label: "Estado", type: "select", sql: "VARCHAR(30) NOT NULL DEFAULT 'activo'", options: ["activo", "inactivo"], defaultValue: "activo" }
    ]
  },

  expenses: {
    key: "expenses",
    label: "Gastos",
    tableName: "expenses",
    routePath: "/expenses",
    dependsOn: [],
    labelField: "description",
    idSql: "id BIGSERIAL PRIMARY KEY",
    allowCreate: true,
    allowUpdate: true,
    allowDelete: true,
    tableChecks: ["amount > 0"],
    fields: [
      {
        name: "category_id",
        label: "Categoria gasto",
        type: "relation",
        sql: "BIGINT",
        references: { table: "categories", column: "id", onDelete: "SET NULL" },
        relation: { moduleKey: "categories", labelField: "name" }
      },
      { name: "expense_type", label: "Tipo gasto", type: "select", sql: "VARCHAR(50) NOT NULL DEFAULT 'gasto_informal'", options: ["compra_con_factura", "compra_con_boleta", "gasto_informal", "pago_honorarios", "sueldo", "otro"], defaultValue: "gasto_informal", required: true },
      { name: "description", label: "Descripcion", type: "text", sql: "VARCHAR(220) NOT NULL", required: true },
      { name: "recipient_name", label: "Proveedor / receptor", type: "text", sql: "VARCHAR(160)" },
      { name: "amount", label: "Monto gasto", type: "number", sql: "INTEGER NOT NULL", required: true, minValue: 1 },
      { name: "spent_at", label: "Fecha gasto", type: "date", sql: "DATE NOT NULL", required: true },
      { name: "tax_deductible", label: "Deducible", type: "select", sql: "BOOLEAN NOT NULL DEFAULT false", options: ["true", "false"], defaultValue: "false" },
      { name: "payment_method", label: "Medio de pago", type: "select", sql: "VARCHAR(40) NOT NULL DEFAULT 'manual'", options: ["manual", "efectivo", "transferencia", "tarjeta", "otro"], defaultValue: "manual" },
      { name: "document_url", label: "URL respaldo", type: "text", sql: "TEXT" },
      { name: "notes", label: "Notas", type: "textarea", sql: "TEXT" }
    ]
  },

  tasks: {
    key: "tasks",
    label: "Tareas / seguimiento",
    tableName: "tasks",
    routePath: "/tasks",
    dependsOn: [],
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
        optionalRelation: true,
        references: { table: "orders", column: "id", onDelete: "SET NULL" },
        relation: { moduleKey: "orders", labelField: "order_number" }
      },
      {
        name: "assigned_to",
        label: "Asignado a",
        type: "relation",
        sql: "UUID",
        references: { table: "users", column: "id", onDelete: "SET NULL" },
        relation: { moduleKey: "users", labelField: "email" }
      },
      { name: "priority", label: "Prioridad", type: "select", sql: "VARCHAR(30) NOT NULL DEFAULT 'normal'", options: ["baja", "normal", "alta"], defaultValue: "normal" },
      { name: "status", label: "Estado", type: "select", sql: "VARCHAR(30) NOT NULL DEFAULT 'pendiente'", options: ["pendiente", "realizada", "cancelada"], defaultValue: "pendiente" },
      { name: "due_date", label: "Vence", type: "date", sql: "DATE" },
      { name: "completed_at", label: "Completada", type: "date", sql: "DATE" },
      { name: "related_entity", label: "Entidad relacionada", type: "text", sql: "VARCHAR(60)" },
      { name: "related_entity_id", label: "ID entidad relacionada", type: "text", sql: "VARCHAR(80)" }
    ]
  },

  documents: {
    key: "documents",
    label: "Documentos",
    tableName: "documents",
    routePath: "/documents",
    dependsOn: [],
    labelField: "title",
    idSql: "id BIGSERIAL PRIMARY KEY",
    allowCreate: true,
    allowUpdate: true,
    allowDelete: true,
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
        relation: { moduleKey: "orders", labelField: "order_number" }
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
        name: "sales_document_id",
        label: "Documento venta",
        type: "relation",
        sql: "UUID",
        optionalRelation: true,
        references: { table: "sales_documents", column: "id", onDelete: "CASCADE" },
        relation: { moduleKey: "sales_documents", labelField: "folio_number" }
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

  images: {
    key: "images",
    label: "Imagenes",
    tableName: "images",
    routePath: "/images",
    dependsOn: [],
    labelField: "title",
    idSql: "id BIGSERIAL PRIMARY KEY",
    allowCreate: true,
    allowUpdate: true,
    allowDelete: true,
    constraints: [
      { type: "exactlyOneOf", fields: ["product_id", "service_id"], message: "DEBE_VINCULAR_PRODUCTO_O_SERVICIO" }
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

  addresses: {
    key: "addresses",
    label: "Direcciones",
    tableName: "addresses",
    routePath: "/addresses",
    dependsOn: [],
    labelField: "label",
    idSql: "id BIGSERIAL PRIMARY KEY",
    allowCreate: true,
    allowUpdate: true,
    allowDelete: true,
    fields: [
      {
        name: "customer_id",
        label: "Cliente",
        type: "relation",
        sql: "BIGINT NOT NULL",
        required: true,
        references: { table: "customers", column: "id", onDelete: "CASCADE" },
        relation: { moduleKey: "customers", labelField: "name" }
      },
      { name: "label", label: "Etiqueta", type: "text", sql: "VARCHAR(100) NOT NULL", required: true },
      { name: "address", label: "Direccion", type: "textarea", sql: "TEXT NOT NULL", required: true },
      { name: "city", label: "Ciudad", type: "text", sql: "VARCHAR(120)" },
      { name: "region", label: "Region", type: "text", sql: "VARCHAR(120)" },
      { name: "country", label: "Pais", type: "text", sql: "VARCHAR(120) NOT NULL DEFAULT 'Chile'", defaultValue: "Chile" },
      { name: "is_default", label: "Por defecto", type: "select", sql: "BOOLEAN NOT NULL DEFAULT false", options: ["true", "false"], defaultValue: "false" }
    ]
  }
};

const CORE_CRUD_MODULE_KEYS = [
  "business_settings",
  "customers",
  "categories",
  "payment_methods",
  "communications"
];

const DOMAIN_MODULES = {
  commercial: {
    key: "commercial",
    label: "Commercial",
    dependsOn: [],
    modules: ["orders", "order_items", "payments", "sales_documents"]
  },
  ecommerce: {
    key: "ecommerce",
    label: "Ecommerce",
    dependsOn: ["commercial"],
    anyDependsOn: ["inventory", "services"],
    modules: ["quotes", "quote_items", "carts", "cart_items"]
  },
  inventory: {
    key: "inventory",
    label: "Inventory",
    dependsOn: [],
    modules: ["products", "suppliers", "purchases", "inventory_movements"]
  },
  services: {
    key: "services",
    label: "Services",
    dependsOn: [],
    modules: ["services"]
  },
  finance_ops: {
    key: "finance_ops",
    label: "Finance & Ops",
    dependsOn: [],
    modules: ["expenses", "tasks", "documents", "images", "addresses"]
  }
};

const DOMAIN_ORDER = ["commercial", "ecommerce", "inventory", "services", "finance_ops"];
const MODULE_ORDER = [
  ...CORE_CRUD_MODULE_KEYS,
  ...DOMAIN_ORDER.flatMap((key) => DOMAIN_MODULES[key].modules)
];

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
  CORE_CRUD_MODULE_KEYS,
  DOMAIN_MODULES,
  DOMAIN_ORDER,
  MODULE_ORDER,
  SYSTEM_CRUD_MODULES
};
