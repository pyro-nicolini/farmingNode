const {
  OPTIONAL_CRUD_MODULES,
  CORE_CRUD_MODULE_KEYS,
  DOMAIN_MODULES,
  DOMAIN_ORDER,
  MODULE_ORDER,
  SYSTEM_CRUD_MODULES
} = require("./modules/registry");
const {
  cloneModule,
  resolveModuleDependencies,
  filterRuntimeModule,
  getSelectedCrudModules,
  getInstalledKeys,
  getSchemaModules
} = require("./modules/selection");
const {
  fileText,
  sanitizeProjectName,
  toDatabaseName,
  normalizePostgresConfig,
  normalizeAdminConfig,
  escapeEnvValue,
  writeFiles,
  addPrefix
} = require("./utils/project");
const { buildSchemaSql } = require("./builders/sql.builder");
const { buildCrudModulesJs } = require("./builders/modules-config.builder");
const {
  buildPublicModulesConfig,
  buildDocsJson,
  generatedDocsHtml
} = require("./builders/docs.builder");
const { generatedAdminModulesTestJs } = require("./builders/tests.builder");
const {
  buildBackendPackageJson,
  buildBackendReadme
} = require("./builders/package.builder");
const { backendFiles } = require("./builders/backend-files.builder");
const { frontendFiles } = require("./builders/frontend-files.builder");
const {
  generatedAdminHtml,
  generatedAdminJs
} = require("./templates/admin.template");

module.exports = {
  OPTIONAL_CRUD_MODULES,
  CORE_CRUD_MODULE_KEYS,
  DOMAIN_MODULES,
  DOMAIN_ORDER,
  MODULE_ORDER,
  SYSTEM_CRUD_MODULES,
  cloneModule,
  resolveModuleDependencies,
  filterRuntimeModule,
  getSelectedCrudModules,
  getInstalledKeys,
  getSchemaModules,
  fileText,
  sanitizeProjectName,
  toDatabaseName,
  normalizePostgresConfig,
  normalizeAdminConfig,
  escapeEnvValue,
  writeFiles,
  addPrefix,
  buildSchemaSql,
  buildCrudModulesJs,
  buildPublicModulesConfig,
  buildDocsJson,
  generatedDocsHtml,
  generatedAdminModulesTestJs,
  buildBackendPackageJson,
  buildBackendReadme,
  backendFiles,
  frontendFiles,
  generatedAdminHtml,
  generatedAdminJs
};
