const { buildSchemaSql } = require("./sql.builder");
const { buildCrudModulesJs } = require("./modules-config.builder");
const { buildPublicModulesConfig, buildDocsJson, generatedDocsHtml } = require("./docs.builder");
const { generatedAdminModulesTestJs } = require("./tests.builder");
const { buildBackendPackageJson, buildBackendReadme } = require("./package.builder");
const { generatedAdminHtml, generatedAdminJs } = require("../templates/admin.template");
const { toDatabaseName, normalizePostgresConfig, normalizeAdminConfig, escapeEnvValue, fileText } = require("../utils/project");
const { getSelectedCrudModules } = require("../modules/selection");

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
BCRYPT_SALT_ROUNDS=10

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
const bcrypt = require("bcryptjs");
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

  const passwordHash = await bcrypt.hash(
    password,
    Number(process.env.BCRYPT_SALT_ROUNDS || 10)
  );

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

const bcrypt = require("bcryptjs");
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

  const passwordHash = await bcrypt.hash(
    password,
    Number(process.env.BCRYPT_SALT_ROUNDS || 10)
  );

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
  BCRYPT_SALT_ROUNDS: Number(process.env.BCRYPT_SALT_ROUNDS || 10)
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
  return pool.query(text, params).catch((error) => {
    error.queryText = text;
    error.queryParams = params || [];
    throw error;
  });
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

    const salesDocuments = orderIds.length
      ? await safeQuery("SELECT * FROM sales_documents WHERE order_id = ANY($1::bigint[]) ORDER BY created_at DESC", [orderIds])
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
        salesDocuments,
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
      if (mod.key !== "carts" && mod.key !== "quotes") {
        throw createHttpError(400, "ACCION_INVALIDA");
      }

      const result = mod.key === "carts"
        ? await repo.convertCartToOrder(req.params.id, req.user.id)
        : await repo.convertQuoteToOrder(req.params.id, req.user.id);

      await logsRepo.writeLog(req.user.id, mod.key + ".convertir_en_orden", mod.tableName, req.params.id, {
        [mod.key === "carts" ? "cart_id" : "quote_id"]: req.params.id,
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
    console.error({
      message: error.message || "ERROR_INTERNO",
      code: error.code || null,
      details: error.details || null,
      queryText: error.queryText || null,
      queryParams: error.queryParams || null,
      stack: error.stack || null
    });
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
  const availableColumns = new Set(allColumns);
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

  async function applySalesDocumentSnapshot(data, merged) {
    if (mod.key !== "sales_documents" || !merged.order_id) return;

    const result = await query(
      `SELECT tax_rate, subtotal_net_snapshot, tax_amount_snapshot, total_gross_snapshot
       FROM orders
       WHERE id = $1`,
      [merged.order_id]
    );

    if (result.rowCount === 0) {
      throw createHttpError(400, "ORDEN_NO_EXISTE_PARA_DOCUMENTO");
    }

    const order = result.rows[0];

    if (data.tax_rate === undefined) data.tax_rate = Number(order.tax_rate || 0);
    if (data.net_amount === undefined) data.net_amount = Number(order.subtotal_net_snapshot || 0);
    if (data.tax_amount === undefined) data.tax_amount = Number(order.tax_amount_snapshot || 0);
    if (data.gross_amount === undefined) data.gross_amount = Number(order.total_gross_snapshot || 0);
  }

  async function applyOrderItemTotals(data, merged) {
    if (mod.key !== "order_items") return;

    let taxRate = merged.tax_rate_snapshot;

    if (taxRate === undefined || taxRate === null || taxRate === "") {
      if (!merged.order_id) {
        throw createHttpError(400, "ORDEN_REQUERIDA_PARA_ITEM");
      }

      const orderResult = await query(
        "SELECT tax_rate FROM orders WHERE id = $1",
        [merged.order_id]
      );

      if (orderResult.rowCount === 0) {
        throw createHttpError(400, "ORDEN_NO_EXISTE_PARA_ITEM");
      }

      taxRate = Number(orderResult.rows[0].tax_rate || 0);
      data.tax_rate_snapshot = taxRate;
      merged.tax_rate_snapshot = taxRate;
    }

    const lineNet = Number(merged.quantity || 0) * Number(merged.unit_price_net_snapshot || 0);
    const lineTax = Math.round(lineNet * (Number(taxRate || 0) / 100));

    data.tax_amount_snapshot = lineTax;
    merged.tax_amount_snapshot = lineTax;
    data.line_total_gross_snapshot = lineNet + lineTax;
    merged.line_total_gross_snapshot = data.line_total_gross_snapshot;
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
      if (availableColumns.has(column) && value !== undefined) {
        insertColumns.push(column);
        values.push(value);
      }
    }

    pushColumn("cart_id", data.cart_id);
    pushColumn("product_id", data.product_id || null);
    pushColumn("service_id", data.service_id || null);
    pushColumn("source_type", data.source_type || null);
    pushColumn("source_id", data.source_id || null);
    pushColumn("description", data.description || null);
    pushColumn("notes", data.notes || null);
    pushColumn("quantity", quantity);
    pushColumn("unit_price_net_snapshot", data.unit_price_net_snapshot);
    pushColumn("created_by", userId || null);

    const placeholders = values.map((_, index) => "$" + (index + 1));

    const result = await query(
      `INSERT INTO cart_items (${insertColumns.join(", ")})
       VALUES (${placeholders.join(", ")})
       ON CONFLICT (cart_id, ${conflictField})
       ${availableColumns.has(conflictField) ? `WHERE ${conflictField} IS NOT NULL` : ""}
       DO UPDATE SET
         quantity = cart_items.quantity + EXCLUDED.quantity,
         unit_price_net_snapshot = EXCLUDED.unit_price_net_snapshot,
         source_type = COALESCE(EXCLUDED.source_type, cart_items.source_type),
         source_id = COALESCE(EXCLUDED.source_id, cart_items.source_id),
         description = COALESCE(EXCLUDED.description, cart_items.description),
         notes = COALESCE(EXCLUDED.notes, cart_items.notes),
         updated_at = now()
       RETURNING *`,
      values
    );

    return result.rows[0];
  }

  async function insertRecord(client, targetTable, data, userId) {
    const insertColumns = Object.keys(data);
    const values = Object.values(data);

    insertColumns.push("created_by");
    values.push(userId || null);

    const placeholders = values.map((_, index) => "$" + (index + 1));
    const result = await client.query(
      `INSERT INTO ${targetTable} (${insertColumns.join(", ")})
       VALUES (${placeholders.join(", ")})
       RETURNING *`,
      values
    );

    return result.rows[0];
  }

  function movementDeltaFor(type, quantity) {
    if (type === "salida") return -Math.abs(quantity);
    return Math.abs(quantity);
  }

  async function applyInventoryMovementOnClient(client, movementData, userId) {
    const quantity = Number(movementData.quantity || 0);

    if (!movementData.product_id) {
      throw createHttpError(400, "PRODUCTO_REQUERIDO_PARA_MOVIMIENTO");
    }

    if (!Number.isFinite(quantity) || quantity <= 0) {
      throw createHttpError(400, "CANTIDAD_INVALIDA");
    }

    const productResult = await client.query(
      "SELECT stock FROM products WHERE id = $1 FOR UPDATE",
      [movementData.product_id]
    );

    if (productResult.rowCount === 0) {
      throw createHttpError(400, "PRODUCTO_NO_EXISTE_PARA_MOVIMIENTO");
    }

    const currentStock = Number(productResult.rows[0].stock || 0);
    const delta = movementDeltaFor(movementData.movement_type, quantity);
    const nextStock = currentStock + delta;

    if (nextStock < 0) {
      throw createHttpError(400, "STOCK_INSUFICIENTE_PARA_MOVIMIENTO");
    }

    const movement = await insertRecord(client, "inventory_movements", {
      product_id: movementData.product_id,
      movement_type: movementData.movement_type,
      quantity,
      reason: movementData.reason || null,
      reference_type: movementData.reference_type || null,
      reference_id: movementData.reference_id || null
    }, userId);

    await client.query(
      "UPDATE products SET stock = $2, updated_at = now() WHERE id = $1",
      [movementData.product_id, nextStock]
    );

    return movement;
  }

  async function createInventoryMovementWithStock(data, userId) {
    const client = await pool.connect();

    try {
      await client.query("BEGIN");
      const movement = await applyInventoryMovementOnClient(client, data, userId);
      await client.query("COMMIT");
      return movement;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async function createPurchaseWithInventoryMovement(data, userId) {
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const purchase = await insertRecord(client, tableName, data, userId);

      if (data.product_id) {
        await applyInventoryMovementOnClient(client, {
          product_id: data.product_id,
          movement_type: "entrada",
          quantity: Number(data.quantity || 1),
          reason: data.description || "Ingreso por compra",
          reference_type: "purchase",
          reference_id: String(purchase.id)
        }, userId);
      }

      await client.query("COMMIT");
      return purchase;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async function create(input, userId) {
    const data = normalizeInput(input, "create");
    const merged = { ...data };

    validateConstraints(merged);
    await applyPriceSnapshot(data, merged);
    await applyAutoFields(data, merged);
    await applyOrderItemTotals(data, merged);
    await applySalesDocumentSnapshot(data, merged);

    if (mod.key === "cart_items") {
      return upsertCartItem(data, userId);
    }

    if (mod.key === "inventory_movements") {
      return createInventoryMovementWithStock(data, userId);
    }

    if (mod.key === "purchases") {
      return createPurchaseWithInventoryMovement(data, userId);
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

    const client = {
      query
    };

    return insertRecord(client, tableName, data, userId);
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
    await applyOrderItemTotals(data, merged);
    await applySalesDocumentSnapshot(data, merged);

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

  function buildOrderNumber(prefix, sourceId) {
    return prefix + "-" + Date.now().toString(36).toUpperCase() + "-" + String(sourceId);
  }

  async function getBusinessTaxRate(client) {
    const result = await client.query(
      "SELECT tax_rate FROM business_settings ORDER BY id ASC LIMIT 1"
    );

    return result.rowCount ? Number(result.rows[0].tax_rate || 0) : 0;
  }

  async function resolveItemTaxRate(client, item, defaultTaxRate) {
    if (item.product_id) {
      const result = await client.query(
        "SELECT COALESCE(taxable, true) AS taxable FROM products WHERE id = $1",
        [item.product_id]
      );

      if (result.rowCount > 0 && !result.rows[0].taxable) {
        return 0;
      }
    }

    if (item.service_id) {
      const result = await client.query(
        "SELECT COALESCE(taxable, true) AS taxable FROM services WHERE id = $1",
        [item.service_id]
      );

      if (result.rowCount > 0 && !result.rows[0].taxable) {
        return 0;
      }
    }

    return defaultTaxRate;
  }

  async function getTableColumns(client, tableName) {
    const result = await client.query(
      `SELECT column_name
       FROM information_schema.columns
       WHERE table_schema = 'public'
         AND table_name = $1`,
      [tableName]
    );

    return new Set(result.rows.map((row) => row.column_name));
  }

  async function convertSourceToOrder(config) {
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const sourceResult = await client.query(
        `SELECT * FROM ${config.sourceTable} WHERE id = $1`,
        [config.sourceId]
      );
      const source = sourceResult.rows[0];

      if (!source) {
        throw createHttpError(404, config.notFoundMessage);
      }

      if (source.status === config.convertedStatus) {
        throw createHttpError(409, config.alreadyConvertedMessage);
      }

      const itemsResult = await client.query(
        `SELECT * FROM ${config.itemsTable} WHERE ${config.sourceKey}_id = $1 ORDER BY id ASC`,
        [config.sourceId]
      );
      const items = itemsResult.rows;

      if (items.length === 0) {
        throw createHttpError(409, config.emptyItemsMessage);
      }

      const orderColumns = await getTableColumns(client, "orders");
      const orderItemColumns = await getTableColumns(client, "order_items");
      const defaultTaxRate = await getBusinessTaxRate(client);
      const orderNumber = buildOrderNumber(config.orderPrefix, config.sourceId);
      let subtotalNet = 0;
      let taxAmount = 0;
      const normalizedItems = [];

      for (const item of items) {
        const itemTaxRate = await resolveItemTaxRate(client, item, Number(source.tax_rate ?? defaultTaxRate));
        const lineNet = Number(item.line_total_net || (Number(item.quantity || 0) * Number(item.unit_price_net_snapshot || 0)));
        const lineTax = Math.round(lineNet * (Number(itemTaxRate || 0) / 100));
        const lineGross = lineNet + lineTax;

        subtotalNet += lineNet;
        taxAmount += lineTax;
        normalizedItems.push({
          ...item,
          itemTaxRate,
          lineTax,
          lineGross
        });
      }

      const totalGross = subtotalNet + taxAmount;
      const orderInsertColumns = [];
      const orderValues = [];

      function pushOrderColumn(column, value) {
        if (orderColumns.has(column) && value !== undefined) {
          orderInsertColumns.push(column);
          orderValues.push(value);
        }
      }

      pushOrderColumn(config.sourceKey + "_id", source.id);
      pushOrderColumn("customer_id", source.customer_id || null);
      pushOrderColumn("order_number", orderNumber);
      pushOrderColumn("status", "pendiente");
      pushOrderColumn("currency", source.currency || "CLP");
      pushOrderColumn("tax_rate", Number(source.tax_rate ?? defaultTaxRate));
      pushOrderColumn("subtotal_net_snapshot", subtotalNet);
      pushOrderColumn("tax_amount_snapshot", taxAmount);
      pushOrderColumn("total_gross_snapshot", totalGross);
      pushOrderColumn("notes", config.notePrefix + " ID " + source.id);
      pushOrderColumn("created_by", config.userId || null);

      const orderPlaceholders = orderValues.map((_, index) => "$" + (index + 1));
      const orderResult = await client.query(
        `INSERT INTO orders (${orderInsertColumns.join(", ")})
         VALUES (${orderPlaceholders.join(", ")})
         RETURNING *`,
        orderValues
      );

      const order = orderResult.rows[0];

      for (const item of normalizedItems) {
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
        pushColumn("tax_rate_snapshot", item.itemTaxRate);
        pushColumn("tax_amount_snapshot", item.lineTax);
        pushColumn("line_total_gross_snapshot", item.lineGross);
        pushColumn("created_by", config.userId || null);

        const placeholders = values.map((_, index) => "$" + (index + 1));

        await client.query(
          `INSERT INTO order_items (${insertColumns.join(", ")})
           VALUES (${placeholders.join(", ")})`,
          values
        );
      }

      await client.query(
        `UPDATE ${config.sourceTable} SET status = $2 WHERE id = $1`,
        [config.sourceId, config.convertedStatus]
      );

      await client.query("COMMIT");

      return {
        [config.sourceKey]: source,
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

  async function convertCartToOrder(cartId, userId) {
    return convertSourceToOrder({
      sourceTable: "carts",
      itemsTable: "cart_items",
      sourceKey: "cart",
      sourceId: cartId,
      userId,
      orderPrefix: "ORD",
      notePrefix: "Creada desde carrito",
      convertedStatus: "convertido",
      notFoundMessage: "CARRITO_NO_ENCONTRADO",
      alreadyConvertedMessage: "CARRITO_YA_CONVERTIDO",
      emptyItemsMessage: "CARRITO_SIN_ITEMS"
    });
  }

  async function convertQuoteToOrder(quoteId, userId) {
    return convertSourceToOrder({
      sourceTable: "quotes",
      itemsTable: "quote_items",
      sourceKey: "quote",
      sourceId: quoteId,
      userId,
      orderPrefix: "COT",
      notePrefix: "Creada desde cotizacion",
      convertedStatus: "convertida",
      notFoundMessage: "COTIZACION_NO_ENCONTRADA",
      alreadyConvertedMessage: "COTIZACION_YA_CONVERTIDA",
      emptyItemsMessage: "COTIZACION_SIN_ITEMS"
    });
  }

  return {
    list,
    findById,
    create,
    update,
    remove,
    convertCartToOrder,
    convertQuoteToOrder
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
const bcrypt = require("bcryptjs");
const { env } = require("../config/env");

async function hashPassword(password) {
  return bcrypt.hash(password, env.BCRYPT_SALT_ROUNDS);
}

async function verifyPassword(password, passwordHash) {
  return bcrypt.compare(password, passwordHash);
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


module.exports = {
  backendFiles
};


