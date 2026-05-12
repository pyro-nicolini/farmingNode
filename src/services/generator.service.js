const fs = require("fs");
const path = require("path");

const { getSelectedModuleDefinitions } = require("./module-registry");

const projectRoot = path.resolve(__dirname, "../..");
const generatedRoot = path.join(projectRoot, "generated");
const sourceRoot = path.join(projectRoot, "src");
const defaultBackendPort = 4000;
const defaultFrontendPort = 5173;

function slugifyProjectName(name) {
  return String(name || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function resetDir(dirPath) {
  fs.rmSync(dirPath, { recursive: true, force: true });
  fs.mkdirSync(dirPath, { recursive: true });
}

function writeJson(filePath, data) {
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

function writeText(filePath, content) {
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, content, "utf8");
}

function copyFile(relativeSourcePath, targetRoot, relativeTargetPath = relativeSourcePath) {
  const sourcePath = path.join(projectRoot, relativeSourcePath);
  const targetPath = path.join(targetRoot, relativeTargetPath);
  ensureDir(path.dirname(targetPath));
  fs.copyFileSync(sourcePath, targetPath);
}

function ensureBackendGitignore(projectDir) {
  writeText(
    path.join(projectDir, ".gitignore"),
    [
      "node_modules/",
      ".env",
      ".env.*",
      "!.env.example",
      "coverage/",
      ".nyc_output/",
      "dist/",
      "build/",
      "*.log",
      "npm-debug.log*",
      "yarn-debug.log*",
      "yarn-error.log*",
      "pnpm-debug.log*",
      ".DS_Store",
      "Thumbs.db",
      "",
    ].join("\n"),
  );
}

function toDatabaseName(projectName, payload) {
  return slugifyProjectName(payload.databaseName || projectName).replace(/-/g, "_");
}

function buildBackendEnv(projectName, payload) {
  const postgres = payload.postgres || {};
  const admin = payload.admin || {};
  const port = Number(payload.port || defaultBackendPort);

  return [
    "NODE_ENV=development",
    `PORT=${port}`,
    "",
    `PGHOST=${postgres.host || "localhost"}`,
    `PGPORT=${Number(postgres.port || 5432)}`,
    `PGUSER=${postgres.user || "postgres"}`,
    `PGPASSWORD=${postgres.password || "change_me_local_only"}`,
    `PGDATABASE=${toDatabaseName(projectName, payload) || "app_db"}`,
    "DB_MAINTENANCE_DATABASE=postgres",
    `ADMIN_EMAIL=${admin.email || "admin@admin.com"}`,
    `ADMIN_PASSWORD=${admin.password || "change_me_admin_password"}`,
    `JWT_SECRET=${payload.jwtSecret || "change_me_to_a_long_random_secret"}`,
    "COOKIE_NAME=app_session",
    "",
  ].join("\n");
}

function buildBackendEnvExample(projectName) {
  return [
    "NODE_ENV=development",
    `PORT=${defaultBackendPort}`,
    "",
    "PGHOST=localhost",
    "PGPORT=5432",
    "PGUSER=postgres",
    "PGPASSWORD=change_me_local_only",
    `PGDATABASE=${slugifyProjectName(projectName).replace(/-/g, "_") || "app_db"}`,
    "DB_MAINTENANCE_DATABASE=postgres",
    "ADMIN_EMAIL=admin@admin.com",
    "ADMIN_PASSWORD=change_me_admin_password",
    "JWT_SECRET=change_me_to_a_long_random_secret",
    "COOKIE_NAME=app_session",
    "",
  ].join("\n");
}

function writeBackendPackageJson(projectDir, projectName) {
  writeJson(path.join(projectDir, "package.json"), {
    name: projectName,
    version: "1.0.0",
    private: true,
    main: "index.js",
    scripts: {
      dev: "nodemon index.js",
      start: "node index.js",
      setup: "node scripts/setup.js",
      "kill:db": "node scripts/kill-db.js",
    },
    dependencies: {
      "cookie-parser": "^1.4.7",
      dotenv: "^16.4.7",
      express: "^4.21.2",
      jsonwebtoken: "^9.0.2",
      pg: "^8.13.1",
    },
    devDependencies: {
      nodemon: "^3.1.9",
    },
  });
}

function buildModuleConfigFile(moduleDefinitions) {
  return (
    "module.exports = " +
    JSON.stringify(moduleDefinitions, null, 2) +
    ";\n"
  );
}

function buildBackendIndexFile() {
  return [
    'require("./src/server");',
    "",
  ].join("\n");
}

function buildEnvConfigFile() {
  return [
    'require("dotenv").config();',
    "",
    "function required(name) {",
    "  const value = process.env[name];",
    "",
    "  if (!value) {",
    '    throw new Error(name + "_REQUIRED");',
    "  }",
    "",
    "  return value;",
    "}",
    "",
    "const env = {",
    '  NODE_ENV: process.env.NODE_ENV || "development",',
    "  PORT: Number(process.env.PORT || 4000),",
    '  PGHOST: process.env.PGHOST || "localhost",',
    "  PGPORT: Number(process.env.PGPORT || 5432),",
    '  PGUSER: required("PGUSER"),',
    '  PGPASSWORD: required("PGPASSWORD"),',
    '  PGDATABASE: required("PGDATABASE"),',
    '  DB_MAINTENANCE_DATABASE: process.env.DB_MAINTENANCE_DATABASE || "postgres",',
    '  ADMIN_EMAIL: required("ADMIN_EMAIL"),',
    '  ADMIN_PASSWORD: required("ADMIN_PASSWORD"),',
    '  JWT_SECRET: required("JWT_SECRET"),',
    '  COOKIE_NAME: process.env.COOKIE_NAME || "app_session",',
    "};",
    "",
    "module.exports = { env };",
    "",
  ].join("\n");
}

function buildDbConfigFile() {
  return [
    'const { Pool } = require("pg");',
    'const { env } = require("./env");',
    "",
    "const pool = new Pool({",
    "  host: env.PGHOST,",
    "  port: env.PGPORT,",
    "  user: env.PGUSER,",
    "  password: env.PGPASSWORD,",
    "  database: env.PGDATABASE,",
    "});",
    "",
    "function query(text, params) {",
    "  return pool.query(text, params);",
    "}",
    "",
    "module.exports = { pool, query };",
    "",
  ].join("\n");
}

function buildAuthMiddlewareFile() {
  return [
    'const jwt = require("jsonwebtoken");',
    'const { env } = require("../config/env");',
    "",
    "function getToken(req) {",
    "  const authHeader = req.headers.authorization || '';",
    "",
    '  if (authHeader.startsWith("Bearer ")) {',
    "    return authHeader.slice(7);",
    "  }",
    "",
    "  if (req.cookies && req.cookies[env.COOKIE_NAME]) {",
    "    return req.cookies[env.COOKIE_NAME];",
    "  }",
    "",
    "  return null;",
    "}",
    "",
    "function authenticate(req, res, next) {",
    "  const token = getToken(req);",
    "",
    "  if (!token) {",
    "    return res.status(401).json({ ok: false, error: 'NO_AUTORIZADO' });",
    "  }",
    "",
    "  try {",
    "    req.user = jwt.verify(token, env.JWT_SECRET);",
    "    next();",
    "  } catch (error) {",
    "    return res.status(401).json({ ok: false, error: 'TOKEN_INVALIDO' });",
    "  }",
    "}",
    "",
    "module.exports = authenticate;",
    "",
  ].join("\n");
}

function buildAuthControllerFile() {
  return [
    'const jwt = require("jsonwebtoken");',
    'const { env } = require("../config/env");',
    "",
    "function normalizeEmail(value) {",
    "  return String(value || '').trim().toLowerCase();",
    "}",
    "",
    "function cookieOptions() {",
    "  return {",
    "    httpOnly: true,",
    '    sameSite: "lax",',
    "    secure: env.NODE_ENV === 'production',",
    "    maxAge: 7 * 24 * 60 * 60 * 1000,",
    "  };",
    "}",
    "",
    "function buildUser() {",
    "  return {",
    "    email: normalizeEmail(env.ADMIN_EMAIL),",
    '    role: "admin",',
    "  };",
    "}",
    "",
    "function login(req, res) {",
    "  const email = normalizeEmail(req.body.email);",
    "  const password = String(req.body.password || '');",
    "",
    "  if (email !== normalizeEmail(env.ADMIN_EMAIL) || password !== env.ADMIN_PASSWORD) {",
    "    return res.status(401).json({ ok: false, error: 'CREDENCIALES_INVALIDAS' });",
    "  }",
    "",
    "  const user = buildUser();",
    "  const token = jwt.sign(user, env.JWT_SECRET, { expiresIn: '7d' });",
    "",
    "  res.cookie(env.COOKIE_NAME, token, cookieOptions());",
    "  res.json({ ok: true, token, user });",
    "}",
    "",
    "function me(req, res) {",
    "  res.json({ ok: true, user: req.user });",
    "}",
    "",
    "function logout(req, res) {",
    "  res.clearCookie(env.COOKIE_NAME, cookieOptions());",
    "  res.json({ ok: true });",
    "}",
    "",
    "module.exports = { login, logout, me };",
    "",
  ].join("\n");
}

function buildAuthRouteFile() {
  return [
    'const express = require("express");',
    'const controller = require("../controllers/auth.controller");',
    'const authenticate = require("../middlewares/auth");',
    "",
    "const router = express.Router();",
    "",
    "router.post('/login', controller.login);",
    "router.get('/me', authenticate, controller.me);",
    "router.post('/logout', authenticate, controller.logout);",
    "",
    "module.exports = router;",
    "",
  ].join("\n");
}

function buildDatabaseBootstrapFile() {
  return [
    'const fs = require("fs/promises");',
    'const path = require("path");',
    'const { Client } = require("pg");',
    'const { env } = require("../config/env");',
    "",
    "function getPgConfig(database) {",
    "  return {",
    "    host: env.PGHOST,",
    "    port: env.PGPORT,",
    "    user: env.PGUSER,",
    "    password: env.PGPASSWORD,",
    "    database,",
    "  };",
    "}",
    "",
    "function quoteIdentifier(value) {",
    '  return \'\"\' + String(value).replace(/\"/g, \'\"\"\') + \'\"\';',
    "}",
    "",
    "function assertDatabaseName(value) {",
    '  if (!/^[a-zA-Z_][a-zA-Z0-9_]{0,62}$/.test(value)) {',
    '    throw new Error("INVALID_DATABASE_NAME: " + value);',
    "  }",
    "}",
    "",
    "async function ensureDatabase() {",
    "  assertDatabaseName(env.PGDATABASE);",
    "",
    "  const client = new Client(getPgConfig(env.DB_MAINTENANCE_DATABASE));",
    "  await client.connect();",
    "",
    "  try {",
    '    const exists = await client.query("SELECT 1 FROM pg_database WHERE datname = $1", [env.PGDATABASE]);',
    "",
    "    if (exists.rowCount === 0) {",
    '      await client.query("CREATE DATABASE " + quoteIdentifier(env.PGDATABASE));',
    '      console.log("Database created: " + env.PGDATABASE);',
    "    } else {",
    '      console.log("Database already exists: " + env.PGDATABASE);',
    "    }",
    "  } finally {",
    "    await client.end();",
    "  }",
    "}",
    "",
    "async function applySchema() {",
    '  const schemaPath = path.resolve(__dirname, "..", "..", "sql", "schema.sql");',
    '  const sql = await fs.readFile(schemaPath, "utf8");',
    "  const client = new Client(getPgConfig(env.PGDATABASE));",
    "  await client.connect();",
    "",
    "  try {",
    "    await client.query(sql);",
    '    console.log("Schema applied.");',
    "  } finally {",
    "    await client.end();",
    "  }",
    "}",
    "",
    "async function bootstrapDatabase() {",
    "  await ensureDatabase();",
    "  await applySchema();",
    "}",
    "",
    "module.exports = { bootstrapDatabase, ensureDatabase, applySchema };",
    "",
  ].join("\n");
}

function buildCrudControllerFile() {
  return [
    'const { query } = require("../config/db");',
    'const modules = require("../config/modules");',
    "",
    "function getDefinition(moduleKey) {",
    "  const definition = modules.find((item) => item.key === moduleKey);",
    "",
    "  if (!definition) {",
    '    throw new Error("MODULE_NOT_FOUND: " + moduleKey);',
    "  }",
    "",
    "  return definition;",
    "}",
    "",
    "function getAllowedFields(definition) {",
    "  return definition.fields.map((field) => field.name);",
    "}",
    "",
    "function getFilters(queryParams, allowedFields) {",
    "  const filters = {};",
    "",
    "  for (const key of allowedFields) {",
    "    if (queryParams[key] !== undefined) {",
    "      filters[key] = queryParams[key];",
    "    }",
    "  }",
    "",
    "  return filters;",
    "}",
    "",
    "function getPagination(queryParams) {",
    "  const limit = Math.max(1, Math.min(100, parseInt(queryParams.limit, 10) || 20));",
    "  const offset = Math.max(0, parseInt(queryParams.offset, 10) || 0);",
    "  return { limit, offset };",
    "}",
    "",
    "function mapWritableFields(definition, body) {",
    "  return definition.fields.map((field) => {",
    "    const rawValue = body[field.name];",
    "",
    "    if (rawValue !== undefined) return rawValue;",
    "    if (field.defaultValue !== undefined) return field.defaultValue;",
    "    return null;",
    "  });",
    "}",
    "",
    "function buildCrudController(moduleKey) {",
    "  const definition = getDefinition(moduleKey);",
    "  const allowedFields = getAllowedFields(definition);",
    "",
    "  return {",
    "    async list(req, res, next) {",
    "      try {",
    "        const { limit, offset } = getPagination(req.query);",
    "        const filters = getFilters(req.query, allowedFields);",
    "        const values = Object.values(filters);",
    '        const where = values.length === 0 ? "" : "WHERE " + Object.keys(filters)',
    "          .map((key, index) => `${key} = $${index + 1}`)",
    '          .join(" AND ");',
    "",
    "        const result = await query(",
    '          `SELECT * FROM ${definition.tableName} ${where} ORDER BY id DESC LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,',
    "          [...values, limit, offset],",
    "        );",
    "",
    "        res.json({ ok: true, data: result.rows });",
    "      } catch (error) {",
    "        next(error);",
    "      }",
    "    },",
    "",
    "    async getById(req, res, next) {",
    "      try {",
    '        const result = await query(`SELECT * FROM ${definition.tableName} WHERE id = $1`, [req.params.id]);',
    "",
    "        if (!result.rows[0]) {",
    '          return res.status(404).json({ ok: false, error: "No encontrado" });',
    "        }",
    "",
    "        res.json({ ok: true, data: result.rows[0] });",
    "      } catch (error) {",
    "        next(error);",
    "      }",
    "    },",
    "",
    "    async create(req, res, next) {",
    "      try {",
    "        const values = mapWritableFields(definition, req.body);",
    '        const columns = allowedFields.join(", ");',
    "        const placeholders = allowedFields.map((field, index) => `$${index + 1}`).join(', ');",
    "",
    "        const result = await query(",
    '          `INSERT INTO ${definition.tableName} (${columns}) VALUES (${placeholders}) RETURNING *`,',
    "          values,",
    "        );",
    "",
    "        res.status(201).json({ ok: true, data: result.rows[0] });",
    "      } catch (error) {",
    "        next(error);",
    "      }",
    "    },",
    "",
    "    async update(req, res, next) {",
    "      try {",
    "        const values = mapWritableFields(definition, req.body);",
    '        const assignments = allowedFields.map((field, index) => `${field} = $${index + 1}`).join(", ");',
    "",
    "        const result = await query(",
    '          `UPDATE ${definition.tableName} SET ${assignments}, updated_at = NOW() WHERE id = $${allowedFields.length + 1} RETURNING *`,',
    "          [...values, req.params.id],",
    "        );",
    "",
    "        if (!result.rows[0]) {",
    '          return res.status(404).json({ ok: false, error: "No encontrado" });',
    "        }",
    "",
    "        res.json({ ok: true, data: result.rows[0] });",
    "      } catch (error) {",
    "        next(error);",
    "      }",
    "    },",
    "",
    "    async remove(req, res, next) {",
    "      try {",
    '        const result = await query(`DELETE FROM ${definition.tableName} WHERE id = $1 RETURNING id`, [req.params.id]);',
    "",
    "        if (!result.rows[0]) {",
    '          return res.status(404).json({ ok: false, error: "No encontrado" });',
    "        }",
    "",
    "        res.json({ ok: true });",
    "      } catch (error) {",
    "        next(error);",
    "      }",
    "    },",
    "  };",
    "}",
    "",
    "module.exports = { buildCrudController };",
    "",
  ].join("\n");
}

function buildValidateModuleFile() {
  return [
    'const modules = require("../config/modules");',
    "",
    "function getDefinition(moduleKey) {",
    "  return modules.find((item) => item.key === moduleKey);",
    "}",
    "",
    "function normalizeValue(field, value) {",
    '  if (value === undefined || value === null || value === "") return value;',
    '  if (field.type === "number") return Number(value);',
    "  return value;",
    "}",
    "",
    "function validateField(field, value) {",
    "  if (field.required && (value === undefined || value === null || value === '')) {",
    '    return `${field.name} es requerido`; ',
    "  }",
    "",
    "  if (value === undefined || value === null || value === '') {",
    "    return null;",
    "  }",
    "",
    '  if ((field.type === "text" || field.type === "textarea" || field.type === "email" || field.type === "select") && typeof value !== "string") {',
    '    return `${field.name} debe ser string`;',
    "  }",
    "",
    '  if (field.type === "email" && !String(value).includes("@")) {',
    '    return `${field.name} debe ser un email valido`;',
    "  }",
    "",
    '  if (field.type === "number" && Number.isNaN(Number(value))) {',
    '    return `${field.name} debe ser numerico`;',
    "  }",
    "",
    "  if (field.options && !field.options.includes(String(value))) {",
    '    return `${field.name} tiene un valor invalido`;',
    "  }",
    "",
    "  return null;",
    "}",
    "",
    "function validateModule(moduleKey) {",
    "  const definition = getDefinition(moduleKey);",
    "",
    "  if (!definition) {",
    '    throw new Error("MODULE_NOT_FOUND: " + moduleKey);',
    "  }",
    "",
    "  return (req, res, next) => {",
    "    const normalizedBody = {};",
    "",
    "    for (const field of definition.fields) {",
    "      const value = normalizeValue(field, req.body[field.name]);",
    "      const error = validateField(field, value);",
    "",
    "      if (error) {",
    "        return res.status(400).json({ ok: false, error });",
    "      }",
    "",
    "      if (value !== undefined) {",
    "        normalizedBody[field.name] = value;",
    "      }",
    "    }",
    "",
    "    req.body = normalizedBody;",
    "    next();",
    "  };",
    "}",
    "",
    "module.exports = validateModule;",
    "",
  ].join("\n");
}

function buildModuleRouteFile(moduleDefinition) {
  const statements = [
    'const express = require("express");',
    'const { buildCrudController } = require("../controllers/crud.controller");',
    'const authenticate = require("../middlewares/auth");',
    'const validateModule = require("../middlewares/validate-module");',
    "",
    "const router = express.Router();",
    `const controller = buildCrudController("${moduleDefinition.key}");`,
    "",
    "router.get('/', authenticate, controller.list);",
    "router.get('/:id', authenticate, controller.getById);",
  ];

  if (moduleDefinition.allowCreate !== false) {
    statements.push("router.post('/', authenticate, validateModule('" + moduleDefinition.key + "'), controller.create);");
  }

  if (moduleDefinition.allowUpdate !== false) {
    statements.push("router.put('/:id', authenticate, validateModule('" + moduleDefinition.key + "'), controller.update);");
  }

  if (moduleDefinition.allowDelete !== false) {
    statements.push("router.delete('/:id', authenticate, controller.remove);");
  }

  statements.push("", "module.exports = router;", "");
  return statements.join("\n");
}

function buildRoutesIndexFile(moduleDefinitions) {
  const lines = [
    'const express = require("express");',
    'const authRouter = require("./auth");',
    "",
    "const router = express.Router();",
    "",
  ];

  for (const definition of moduleDefinitions) {
    lines.push(
      `const ${definition.key}Router = require("./${definition.key}");`,
    );
  }

  if (moduleDefinitions.length > 0) {
    lines.push("");
  }

  for (const definition of moduleDefinitions) {
    lines.push(
      `router.use("${definition.routePath}", ${definition.key}Router);`,
    );
  }

  if (moduleDefinitions.length > 0) {
    lines.push("");
  }

  lines.push(
    "router.use('/auth', authRouter);",
    "",
    "router.get('/health', (req, res) => {",
    "  res.json({",
    "    ok: true,",
    '    status: "healthy",',
    "    timestamp: new Date().toISOString(),",
    "  });",
    "});",
    "",
    "module.exports = router;",
    "",
  );

  return lines.join("\n");
}

function buildAppFile() {
  return [
    'const express = require("express");',
    'const path = require("path");',
    'const cookieParser = require("cookie-parser");',
    'const authenticate = require("./middlewares/auth");',
    'const routes = require("./routes");',
    "",
    "const app = express();",
    "",
    'app.use(express.json({ limit: "1mb" }));',
    "app.use(cookieParser());",
    'app.use(express.static(path.join(__dirname, "..", "public")));',
    "app.use('/api', routes);",
    "",
    "app.get('/docs', authenticate, (req, res) => {",
    '  res.sendFile(path.join(__dirname, "..", "public", "docs.html"));',
    "});",
    "",
    "app.get('/docs.json', authenticate, (req, res) => {",
    '  res.sendFile(path.join(__dirname, "..", "public", "docs.json"));',
    "});",
    "",
    "app.get('/', (req, res) => {",
    '  res.sendFile(path.join(__dirname, "..", "public", "index.html"));',
    "});",
    "",
    "app.use((error, req, res, next) => {",
    "  console.error(error);",
    "  res.status(500).json({",
    "    ok: false,",
    '    error: error.message || "ERROR_INTERNO",',
    "  });",
    "});",
    "",
    "module.exports = { app };",
    "",
  ].join("\n");
}

function buildServerFile() {
  return [
    'const { app } = require("./app");',
    'const { env } = require("./config/env");',
    'const { pool } = require("./config/db");',
    'const { bootstrapDatabase } = require("./bootstrap/database");',
    "",
    "let server;",
    "",
    "async function shutdown(signal) {",
    '  console.log("Received " + signal + ". Closing server.");',
    "",
    "  if (!server) {",
    "    await pool.end();",
    "    process.exit(0);",
    "    return;",
    "  }",
    "",
    "  server.close(async () => {",
    "    await pool.end();",
    "    process.exit(0);",
    "  });",
    "}",
    "",
    "process.on('SIGINT', shutdown);",
    "process.on('SIGTERM', shutdown);",
    "",
    "async function start() {",
    "  await bootstrapDatabase();",
    "  server = app.listen(env.PORT, () => {",
    '    console.log("API running on http://localhost:" + env.PORT);',
    "  });",
    "}",
    "",
    "start().catch(async (error) => {",
    '  console.error("Startup failed:", error);',
    "  await pool.end();",
    "  process.exit(1);",
    "});",
    "",
  ].join("\n");
}

function buildSetupScriptFile() {
  return [
    'require("dotenv").config();',
    'const { bootstrapDatabase } = require("../src/bootstrap/database");',
    "",
    "async function main() {",
    '  console.log("Running setup...");',
    "  await bootstrapDatabase();",
    '  console.log("Setup completed.");',
    "}",
    "",
    "main().catch((error) => {",
    "  console.error(error);",
    "  process.exit(1);",
    "});",
    "",
  ].join("\n");
}

function buildKillDbScriptFile() {
  return [
    'require("dotenv").config();',
    'const { Client } = require("pg");',
    'const { env } = require("../src/config/env");',
    "",
    "function quoteIdentifier(value) {",
    '  return \'\"\' + String(value).replace(/\"/g, \'\"\"\') + \'\"\';',
    "}",
    "",
    "async function main() {",
    "  const client = new Client({",
    "    host: env.PGHOST,",
    "    port: env.PGPORT,",
    "    user: env.PGUSER,",
    "    password: env.PGPASSWORD,",
    "    database: env.DB_MAINTENANCE_DATABASE,",
    "  });",
    "",
    "  await client.connect();",
    "",
    "  try {",
    "    await client.query(",
    "      `SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = $1 AND pid <> pg_backend_pid()`",
    "      , [env.PGDATABASE],",
    "    );",
    '    await client.query("DROP DATABASE IF EXISTS " + quoteIdentifier(env.PGDATABASE));',
    '    console.log("Database dropped: " + env.PGDATABASE);',
    "  } finally {",
    "    await client.end();",
    "  }",
    "}",
    "",
    "main().catch((error) => {",
    "  console.error(error);",
    "  process.exit(1);",
    "});",
    "",
  ].join("\n");
}

function mapFieldType(field) {
  if (field.type === "number") return "number";
  if (field.type === "email") return "email";
  if (field.type === "select") return "enum";
  return "string";
}

function buildModuleFields(fields) {
  return fields.map((field) => ({
    name: field.name,
    label: field.label || field.name,
    type: mapFieldType(field),
    required: Boolean(field.required),
    options: field.options || [],
    defaultValue: field.defaultValue,
  }));
}

function buildModuleEndpoints(definition) {
  const basePath = `/api${definition.routePath}`;
  const endpoints = [
    {
      method: "GET",
      path: basePath,
      summary: `Listar ${definition.label.toLowerCase()}`,
      auth: true,
      query: [
        { name: "limit", type: "number" },
        { name: "offset", type: "number" },
        ...definition.fields.map((field) => ({
          name: field.name,
          type: mapFieldType(field),
        })),
      ],
    },
    {
      method: "GET",
      path: `${basePath}/:id`,
      summary: `Obtener ${definition.label.toLowerCase()} por id`,
      auth: true,
      params: [{ name: "id", type: "number", required: true }],
    },
  ];

  if (definition.allowCreate !== false) {
      endpoints.push({
        method: "POST",
        path: basePath,
        summary: `Crear ${definition.label.toLowerCase()}`,
        auth: true,
      body: buildModuleFields(definition.fields),
    });
  }

  if (definition.allowUpdate !== false) {
      endpoints.push({
        method: "PUT",
        path: `${basePath}/:id`,
        summary: `Actualizar ${definition.label.toLowerCase()}`,
        auth: true,
      params: [{ name: "id", type: "number", required: true }],
      body: buildModuleFields(definition.fields),
    });
  }

  if (definition.allowDelete !== false) {
      endpoints.push({
        method: "DELETE",
        path: `${basePath}/:id`,
        summary: `Eliminar ${definition.label.toLowerCase()}`,
        auth: true,
      params: [{ name: "id", type: "number", required: true }],
    });
  }

  return endpoints;
}

function buildDocsData(projectName, moduleDefinitions) {
  return {
    title: `${projectName} API`,
    generatedAt: new Date().toISOString(),
    modules: moduleDefinitions.map((definition) => ({
      key: definition.key,
      label: definition.label,
      routePath: `/api${definition.routePath}`,
      fields: buildModuleFields(definition.fields),
      endpoints: buildModuleEndpoints(definition),
    })),
    endpoints: [
      {
        method: "POST",
        path: "/api/auth/login",
        summary: "Login administrador",
        auth: false,
        body: [
          { name: "email", label: "Email", type: "email", required: true },
          { name: "password", label: "Password", type: "string", required: true },
        ],
      },
      {
        method: "GET",
        path: "/api/auth/me",
        summary: "Sesion actual",
        auth: true,
      },
      {
        method: "POST",
        path: "/api/auth/logout",
        summary: "Cerrar sesion",
        auth: true,
      },
      {
        method: "GET",
        path: "/api/health",
        summary: "Estado del servicio",
        auth: false,
      },
      ...moduleDefinitions.flatMap(buildModuleEndpoints),
    ],
  };
}

function buildDocsHtml(projectName) {
  return [
    "<!doctype html>",
    '<html lang="es">',
    "  <head>",
    '    <meta charset="UTF-8" />',
    '    <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
    `    <title>${projectName} | Documentacion API</title>`,
    "    <style>",
    "      :root { color-scheme: dark; }",
    "      body { font-family: Arial, sans-serif; margin: 0; background: #0f1115; color: #f5f7fa; }",
    "      main { max-width: 1080px; margin: 0 auto; padding: 32px 20px 64px; }",
    "      h1, h2, h3, p { margin-top: 0; }",
    "      .hero { margin-bottom: 32px; padding: 24px; border: 1px solid #2c3440; border-radius: 18px; background: #151922; }",
    "      .module { margin-bottom: 24px; padding: 20px; border: 1px solid #2c3440; border-radius: 18px; background: #131720; }",
    "      .endpoint { margin: 14px 0; padding: 14px; border-radius: 14px; background: #0d1117; border: 1px solid #232b37; }",
    "      .badge { display: inline-block; min-width: 62px; margin-right: 12px; padding: 6px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; text-align: center; }",
    "      .GET { background: #143d2a; color: #7ee2a8; }",
    "      .POST { background: #3f2d10; color: #ffca7a; }",
    "      .PUT { background: #102f42; color: #7cc9ff; }",
    "      .DELETE { background: #3c1517; color: #ff8f98; }",
    "      code { color: #ffd580; }",
    "      ul { padding-left: 20px; }",
    "      .muted { color: #9ba7b7; }",
    "    </style>",
    "  </head>",
    "  <body>",
    "    <main>",
    '      <section class="hero">',
    `        <h1>${projectName} API</h1>`,
    '        <p class="muted">Documentacion modular generada automaticamente desde los modulos exportados.</p>',
    '        <p class="muted">Fuente de verdad: metadata de modulos y rutas activadas durante la generacion.</p>',
    "      </section>",
    '      <div id="docs-root"></div>',
    "    </main>",
    "    <script>",
    "      fetch('./docs.json')",
    "        .then((response) => response.json())",
    "        .then((data) => {",
    "          const root = document.getElementById('docs-root');",
    "          root.innerHTML = data.modules.map((module) => {",
    "            const endpoints = module.endpoints.map((endpoint) => {",
    "              const body = Array.isArray(endpoint.body) && endpoint.body.length > 0",
    "                ? '<p><strong>Body:</strong></p><ul>' + endpoint.body.map((field) => `<li><code>${field.name}</code> · ${field.type}${field.required ? ' · requerido' : ''}</li>`).join('') + '</ul>'",
    "                : '';",
    "              const query = Array.isArray(endpoint.query) && endpoint.query.length > 0",
    "                ? '<p><strong>Query:</strong> ' + endpoint.query.map((item) => `<code>${item.name}</code>`).join(', ') + '</p>'",
    "                : '';",
    "              const params = Array.isArray(endpoint.params) && endpoint.params.length > 0",
    "                ? '<p><strong>Params:</strong> ' + endpoint.params.map((item) => `<code>${item.name}</code>`).join(', ') + '</p>'",
    "                : '';",
    "              return `<article class=\"endpoint\"><div><span class=\"badge ${endpoint.method}\">${endpoint.method}</span><code>${endpoint.path}</code></div><p>${endpoint.summary}</p>${params}${query}${body}</article>`;",
    "            }).join('');",
    "            const fields = module.fields.map((field) => `<li><code>${field.name}</code> · ${field.type}${field.required ? ' · requerido' : ''}</li>`).join('');",
    "            return `<section class=\"module\"><h2>${module.label}</h2><p class=\"muted\"><code>${module.routePath}</code></p><p><strong>Campos:</strong></p><ul>${fields}</ul>${endpoints}</section>`;",
    "          }).join('');",
    "        })",
    "        .catch((error) => {",
    "          document.getElementById('docs-root').innerHTML = `<p>No fue posible cargar la documentacion: ${error.message}</p>`;",
    "        });",
    "    </script>",
    "  </body>",
    "</html>",
    "",
  ].join("\n");
}

function buildLandingHtml(projectName) {
  return [
    "<!doctype html>",
    '<html lang="es">',
    "  <head>",
    '    <meta charset="UTF-8" />',
    '    <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
    `    <title>${projectName} | Login</title>`,
    "    <style>",
    "      body { font-family: Arial, sans-serif; margin: 0; background: #0f1115; color: #f5f7fa; display: grid; min-height: 100vh; place-items: center; }",
    "      section { width: min(520px, calc(100% - 32px)); padding: 32px; background: #151922; border: 1px solid #2c3440; border-radius: 18px; }",
    "      label { display: block; margin-bottom: 8px; color: #9ba7b7; font-size: 12px; text-transform: uppercase; letter-spacing: .08em; }",
    "      input { width: 100%; padding: 12px 14px; border-radius: 12px; border: 1px solid #2c3440; background: #0d1117; color: #f5f7fa; box-sizing: border-box; margin-bottom: 16px; }",
    "      button { width: 100%; padding: 12px 14px; border: 0; border-radius: 12px; background: #ff8a1f; color: #0f1115; font-weight: 700; cursor: pointer; }",
    "      pre { margin-top: 16px; padding: 12px; border-radius: 12px; background: #0d1117; color: #ffd580; white-space: pre-wrap; }",
    "      code { color: #ffd580; }",
    "    </style>",
    "  </head>",
    "  <body>",
    "    <section>",
    `      <h1>${projectName}</h1>`,
    "      <p>Inicia sesion con el administrador configurado en el proyecto generado para acceder a la documentacion modular.</p>",
    "      <form id=\"loginForm\">",
    "        <label for=\"email\">Email</label>",
    "        <input id=\"email\" name=\"email\" type=\"email\" placeholder=\"admin@admin.com\" required />",
    "        <label for=\"password\">Password</label>",
    "        <input id=\"password\" name=\"password\" type=\"password\" placeholder=\"admin1234\" required />",
    "        <button type=\"submit\">Entrar</button>",
    "      </form>",
    "      <pre id=\"result\">Usa las credenciales iniciales del README o del archivo .env</pre>",
    "      <script>",
    "        const form = document.getElementById('loginForm');",
    "        const result = document.getElementById('result');",
    "        form.addEventListener('submit', async (event) => {",
    "          event.preventDefault();",
    "          result.textContent = 'Iniciando sesion...';",
    "          const payload = {",
    "            email: document.getElementById('email').value,",
    "            password: document.getElementById('password').value,",
    "          };",
    "          try {",
    "            const response = await fetch('/api/auth/login', {",
    "              method: 'POST',",
    "              headers: { 'Content-Type': 'application/json' },",
    "              body: JSON.stringify(payload),",
    "            });",
    "            const data = await response.json();",
    "            if (!response.ok) {",
    "              result.textContent = JSON.stringify(data, null, 2);",
    "              return;",
    "            }",
    "            result.textContent = 'Login correcto. Redirigiendo a /docs';",
    "            window.location.href = '/docs';",
    "          } catch (error) {",
    "            result.textContent = error.message;",
    "          }",
    "        });",
    "      </script>",
    "    </section>",
    "  </body>",
    "</html>",
    "",
  ].join("\n");
}

function sqlFieldLine(field) {
  return `  ${field.name} ${field.sql}`;
}

function sqlCheckLines(definition) {
  return (definition.tableChecks || []).map(
    (check, index) =>
      `  CONSTRAINT ${definition.tableName}_check_${index + 1} CHECK (${check})`,
  );
}

function buildSchemaSql(moduleDefinitions) {
  const statements = [];

  for (const definition of moduleDefinitions) {
    const parts = [
      `  ${definition.idSql || "id BIGSERIAL PRIMARY KEY"}`,
      ...definition.fields.map((field) => sqlFieldLine(field)),
      "  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()",
      "  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()",
      ...sqlCheckLines(definition),
    ];

    const lines = [
      `CREATE TABLE IF NOT EXISTS ${definition.tableName} (`,
      parts.join(",\n"),
      ");",
      "",
    ];

    statements.push(lines.join("\n"));
  }

  if (statements.length === 0) {
    statements.push("-- No hay modulos CRUD seleccionados.\n");
  }

  return statements.join("\n");
}

function buildBackendReadme(projectName, payload, docsData) {
  const port = Number(payload.port || defaultBackendPort);
  const admin = payload.admin || {};
  const moduleLines = docsData.modules.length === 0
    ? ["- Solo incluye `GET /api/health`."]
    : docsData.modules.map((module) => `- ${module.label}: \`${module.routePath}\``);

  return [
    `# ${projectName}`,
    "",
    "Backend modular generado desde la metadata de modulos del generador.",
    "",
    "## Incluye",
    "",
    ...moduleLines,
    "",
    "## Documentacion",
    "",
    `- Login: http://localhost:${port}/`,
    `- HTML: http://localhost:${port}/docs`,
    `- JSON: http://localhost:${port}/docs.json`,
    "",
    "La documentacion se genera automaticamente segun los modulos activos del proyecto exportado.",
    "",
    "## Credenciales iniciales",
    "",
    `- Email: ${admin.email || "admin@admin.com"}`,
    `- Password: ${admin.password || "admin1234"}`,
    "",
    "## Instalacion",
    "",
    "npm install",
    "npm run setup",
    "npm run dev",
    "",
    "## Salud",
    "",
    `- API: http://localhost:${port}/api/health`,
    "",
  ].join("\n");
}

function writeBackendProject(projectDir, projectName, payload) {
  const moduleDefinitions = getSelectedModuleDefinitions(payload.selectedModules || []);
  const docsData = buildDocsData(projectName, moduleDefinitions);

  ensureDir(projectDir);
  ensureBackendGitignore(projectDir);

  writeBackendPackageJson(projectDir, projectName);
  writeText(path.join(projectDir, ".env"), buildBackendEnv(projectName, payload));
  writeText(path.join(projectDir, ".env.example"), buildBackendEnvExample(projectName));
  writeText(path.join(projectDir, "README.md"), buildBackendReadme(projectName, payload, docsData));
  writeText(path.join(projectDir, "index.js"), buildBackendIndexFile());

  writeText(path.join(projectDir, "src", "app.js"), buildAppFile());
  writeText(path.join(projectDir, "src", "server.js"), buildServerFile());
  writeText(path.join(projectDir, "src", "config", "env.js"), buildEnvConfigFile());
  writeText(path.join(projectDir, "src", "config", "db.js"), buildDbConfigFile());
  writeText(
    path.join(projectDir, "src", "bootstrap", "database.js"),
    buildDatabaseBootstrapFile(),
  );
  writeText(
    path.join(projectDir, "src", "config", "modules.js"),
    buildModuleConfigFile(moduleDefinitions),
  );
  writeText(
    path.join(projectDir, "src", "controllers", "crud.controller.js"),
    buildCrudControllerFile(),
  );
  writeText(
    path.join(projectDir, "src", "controllers", "auth.controller.js"),
    buildAuthControllerFile(),
  );
  writeText(
    path.join(projectDir, "src", "middlewares", "auth.js"),
    buildAuthMiddlewareFile(),
  );
  writeText(
    path.join(projectDir, "src", "middlewares", "validate-module.js"),
    buildValidateModuleFile(),
  );
  writeText(
    path.join(projectDir, "src", "routes", "auth.js"),
    buildAuthRouteFile(),
  );
  writeText(
    path.join(projectDir, "src", "routes", "index.js"),
    buildRoutesIndexFile(moduleDefinitions),
  );

  for (const definition of moduleDefinitions) {
    writeText(
      path.join(projectDir, "src", "routes", `${definition.key}.js`),
      buildModuleRouteFile(definition),
    );
    copyFile(
      path.join("src", "models", `${definition.key}.model.js`),
      projectDir,
      path.join("src", "models", `${definition.key}.model.js`),
    );
  }

  writeText(path.join(projectDir, "sql", "schema.sql"), buildSchemaSql(moduleDefinitions));
  writeText(path.join(projectDir, "scripts", "setup.js"), buildSetupScriptFile());
  writeText(path.join(projectDir, "scripts", "kill-db.js"), buildKillDbScriptFile());
  writeJson(path.join(projectDir, "public", "docs.json"), docsData);
  writeText(path.join(projectDir, "public", "docs.html"), buildDocsHtml(projectName));
  writeText(path.join(projectDir, "public", "index.html"), buildLandingHtml(projectName));
}

function writeFrontendProject(projectDir, projectName) {
  writeJson(path.join(projectDir, "package.json"), {
    name: projectName,
    version: "1.0.0",
    private: true,
    scripts: {
      dev: "vite",
      build: "vite build",
      preview: "vite preview",
    },
    dependencies: {
      react: "^18.3.1",
      "react-dom": "^18.3.1",
      vite: "^5.4.11",
      "@vitejs/plugin-react": "^4.3.4",
    },
  });

  writeText(
    path.join(projectDir, "index.html"),
    [
      "<!doctype html>",
      '<html lang="es">',
      "  <head>",
      '    <meta charset="UTF-8" />',
      '    <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
      `    <title>${projectName}</title>`,
      "  </head>",
      "  <body>",
      '    <div id="app"></div>',
      '    <script type="module" src="/src/main.js"></script>',
      "  </body>",
      "</html>",
      "",
    ].join("\n"),
  );

  writeText(
    path.join(projectDir, "src", "main.js"),
    [
      "const app = document.getElementById('app');",
      "",
      `app.innerHTML = '<main style=\"font-family: Arial, sans-serif; padding: 32px;\"><h1>${projectName}</h1><p>Frontend base generado.</p></main>';`,
      "",
    ].join("\n"),
  );
}

function generateProject(payload) {
  const projectName = slugifyProjectName(payload.projectName);

  if (!projectName) {
    const error = new Error("Nombre de proyecto invalido");
    error.status = 400;
    error.code = "INVALID_PROJECT_NAME";
    throw error;
  }

  const type = payload.type || "backend";
  const targetDir = path.join(generatedRoot, projectName);

  ensureDir(generatedRoot);
  resetDir(targetDir);

  if (type === "frontend") {
    writeFrontendProject(targetDir, projectName);
  } else if (type === "fullstack") {
    writeBackendProject(path.join(targetDir, "backend"), projectName, payload);
    writeFrontendProject(path.join(targetDir, "frontend"), `${projectName}-frontend`);
  } else {
    writeBackendProject(targetDir, projectName, payload);
  }

  return {
    ok: true,
    message: "Proyecto generado correctamente",
    projectName,
    type,
    outputPath: targetDir,
    selectedModules: payload.selectedModules || [],
    docs: type === "frontend"
      ? null
      : {
          html: type === "fullstack" ? "backend/public/docs.html" : "public/docs.html",
          json: type === "fullstack" ? "backend/public/docs.json" : "public/docs.json",
        },
  };
}

module.exports = { generateProject };
