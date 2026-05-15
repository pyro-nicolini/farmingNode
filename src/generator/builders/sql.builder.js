const { fileText } = require("../utils/project");
const { getInstalledKeys, getSchemaModules } = require("../modules/selection");

function buildColumnSql(field) {
  if (field.virtual) return null;

  return `  ${field.name} ${field.sql}`;
}

function buildAddColumnSql(mod, field) {
  if (field.virtual) return null;

  return `ALTER TABLE IF EXISTS ${mod.tableName} ADD COLUMN IF NOT EXISTS ${field.name} ${field.sql};`;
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
    "quote_id",
    "customer_id",
    "payment_id",
    "payment_method_id",
    "sales_document_id",
    "supplier_id",
    "category_id"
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

function buildAllRelationConstraintsSql(schemaModules) {
  return schemaModules
    .flatMap((mod) => (mod.fields || []).map((field) => buildRelationConstraintSql(mod, field)))
    .filter(Boolean)
    .join("\n");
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

  return `
CREATE TABLE IF NOT EXISTS ${mod.tableName} (
${columns.join(",\n")}
);

${patchColumns}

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
  c.expires_at,
  c.currency,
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

  if (installed.has("quotes")) {
    const hasQuoteItems = installed.has("quote_items");

    views.push(`
CREATE OR REPLACE VIEW v_quote_summary AS
SELECT
  q.id,
  q.customer_id,
  q.status,
  q.currency,
  q.tax_rate,
  q.valid_until,
  q.notes,
  ${hasQuoteItems ? "COALESCE(qi.item_count, 0)::integer" : "0::integer"} AS item_count,
  ${hasQuoteItems ? "COALESCE(qi.total_net, 0)::integer" : "0::integer"} AS total_net,
  q.created_by,
  q.created_at,
  q.updated_at
FROM quotes q
${hasQuoteItems ? `LEFT JOIN (
  SELECT
    quote_id,
    COUNT(*)::integer AS item_count,
    COALESCE(SUM(line_total_net), 0)::integer AS total_net
  FROM quote_items
  GROUP BY quote_id
) qi ON qi.quote_id = q.id` : ""};
`);
  }

  if (installed.has("orders")) {
    const hasOrderItems = installed.has("order_items");
    const hasPayments = installed.has("payments");

    views.push(`
CREATE OR REPLACE VIEW v_order_summary AS
SELECT
  o.id,
  o.quote_id,
  o.cart_id,
  o.customer_id,
  o.order_number,
  o.status,
  o.currency,
  o.tax_rate,
  o.subtotal_net_snapshot,
  o.tax_amount_snapshot,
  o.total_gross_snapshot,
  o.cancelled_at,
  o.completed_at,
  o.notes,
  ${hasOrderItems ? "COALESCE(oi.item_count, 0)::integer" : "0::integer"} AS item_count,
  ${hasPayments ? "COALESCE(p.paid_total, 0)::integer" : "0::integer"} AS paid_total,
  (o.total_gross_snapshot - ${hasPayments ? "COALESCE(p.paid_total, 0)" : "0"})::integer AS balance_due,
  o.created_by,
  o.created_at,
  o.updated_at
FROM orders o
${hasOrderItems ? `LEFT JOIN (
  SELECT
    order_id,
    COUNT(*)::integer AS item_count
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

  if (installed.has("products")) {
    const hasMovements = installed.has("inventory_movements");

    views.push(`
CREATE OR REPLACE VIEW v_inventory_stock_summary AS
SELECT
  p.id,
  p.category_id,
  p.sku,
  p.name,
  p.stock,
  p.min_stock,
  ${hasMovements ? "COALESCE(m.total_entries, 0)::integer" : "0::integer"} AS total_entries,
  ${hasMovements ? "COALESCE(m.total_exits, 0)::integer" : "0::integer"} AS total_exits,
  ${hasMovements ? "COALESCE(m.total_adjustments, 0)::integer" : "0::integer"} AS total_adjustments,
  ${hasMovements ? "COALESCE(m.total_returns, 0)::integer" : "0::integer"} AS total_returns,
  ${hasMovements ? "COALESCE(m.net_movement, 0)::integer" : "0::integer"} AS net_movement,
  ${hasMovements ? "COALESCE(m.movement_count, 0)::integer" : "0::integer"} AS movement_count,
  p.created_by,
  p.created_at,
  p.updated_at
FROM products p
${hasMovements ? `LEFT JOIN (
  SELECT
    product_id,
    COALESCE(SUM(CASE WHEN movement_type = 'entrada' THEN quantity ELSE 0 END), 0)::integer AS total_entries,
    COALESCE(SUM(CASE WHEN movement_type = 'salida' THEN quantity ELSE 0 END), 0)::integer AS total_exits,
    COALESCE(SUM(CASE WHEN movement_type = 'ajuste' THEN quantity ELSE 0 END), 0)::integer AS total_adjustments,
    COALESCE(SUM(CASE WHEN movement_type = 'devolucion' THEN quantity ELSE 0 END), 0)::integer AS total_returns,
    COALESCE(SUM(CASE
      WHEN movement_type IN ('entrada', 'ajuste', 'devolucion') THEN quantity
      WHEN movement_type = 'salida' THEN -quantity
      ELSE 0
    END), 0)::integer AS net_movement,
    COUNT(*)::integer AS movement_count
  FROM inventory_movements
  GROUP BY product_id
) m ON m.product_id = p.id` : ""};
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

  if (installed.has("quote_items")) {
    if (installed.has("products")) {
      sql.push(`
CREATE UNIQUE INDEX IF NOT EXISTS uq_quote_items_quote_product
ON quote_items(quote_id, product_id)
WHERE product_id IS NOT NULL;
`);
    }

    if (installed.has("services")) {
      sql.push(`
CREATE UNIQUE INDEX IF NOT EXISTS uq_quote_items_quote_service
ON quote_items(quote_id, service_id)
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
  const relationConstraintsSql = buildAllRelationConstraintsSql(schemaModules);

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
    relationConstraintsSql,
    buildViewsSql(crudModules),
    buildBusinessRulesSql(crudModules)
  ].filter(Boolean).join("\n\n");
}

module.exports = {
  buildColumnSql,
  buildAddColumnSql,
  buildConstraintChecks,
  buildSafeTableChecks,
  buildRelationConstraintSql,
  buildAllRelationConstraintsSql,
  buildCrudSql,
  buildViewsSql,
  buildBusinessRulesSql,
  buildSchemaSql
};
