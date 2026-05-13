const path = require("path");
const fs = require("fs/promises");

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


module.exports = {
  fileText,
  sanitizeProjectName,
  toDatabaseName,
  normalizePostgresConfig,
  normalizeAdminConfig,
  escapeEnvValue,
  writeFiles,
  addPrefix
};
