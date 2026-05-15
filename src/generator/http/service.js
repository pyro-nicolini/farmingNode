const path = require("path");
const fs = require("fs/promises");
const generator = require("..");

const GENERATED_ROOT = path.resolve(__dirname, "..", "..", "..", "generated");

function assertProjectPath(projectDir) {
  if (!projectDir.startsWith(GENERATED_ROOT + path.sep)) {
    const error = new Error("INVALID_PROJECT_PATH");
    error.status = 400;
    throw error;
  }
}

async function pathExists(targetPath) {
  try {
    await fs.access(targetPath);
    return true;
  } catch (error) {
    return false;
  }
}

function buildFullstackFiles(projectName, postgres, admin, selectedModules, includeUsersCrud, includeTests) {
  return {
    "package.json": JSON.stringify(
      {
        name: projectName,
        version: "1.0.1",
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
    ...generator.addPrefix(
      "apps/backend",
      generator.backendFiles(
        projectName + "-backend",
        postgres,
        admin,
        selectedModules,
        includeUsersCrud,
        includeTests
      )
    ),
    ...generator.addPrefix("apps/frontend", generator.frontendFiles(projectName + "-frontend"))
  };
}

async function generateProject(payload) {
  const projectName = generator.sanitizeProjectName(payload.projectName);
  const type = payload.type;
  const selectedModules = Array.isArray(payload.selectedModules) ? payload.selectedModules : [];
  const includeUsersCrud = payload.includeUsersCrud !== false;
  const includeTests = payload.includeTests !== false;

  if (!projectName) {
    const error = new Error("PROJECT_NAME_REQUIRED");
    error.status = 400;
    throw error;
  }

  if (!["frontend", "backend", "fullstack"].includes(type)) {
    const error = new Error("INVALID_PROJECT_TYPE");
    error.status = 400;
    throw error;
  }

  const projectDir = path.resolve(GENERATED_ROOT, projectName);
  assertProjectPath(projectDir);
  const replacedExistingProject = await pathExists(projectDir);

  const postgres = generator.normalizePostgresConfig(payload.postgres);
  const admin = generator.normalizeAdminConfig(payload.admin);
  const crudModules = generator.getSelectedCrudModules(selectedModules, includeUsersCrud);

  let files = {};

  if (type === "backend") {
    files = generator.backendFiles(
      projectName,
      postgres,
      admin,
      selectedModules,
      includeUsersCrud,
      includeTests
    );
  }

  if (type === "frontend") {
    files = generator.frontendFiles(projectName);
  }

  if (type === "fullstack") {
    files = buildFullstackFiles(
      projectName,
      postgres,
      admin,
      selectedModules,
      includeUsersCrud,
      includeTests
    );
  }

  await fs.rm(projectDir, { recursive: true, force: true });
  await fs.mkdir(projectDir, { recursive: true });
  await generator.writeFiles(projectDir, files);

  return {
    ok: true,
    projectName,
    type,
    replacedExistingProject,
    message: replacedExistingProject
      ? "Proyecto existente reemplazado correctamente."
      : "Proyecto generado correctamente.",
    database: type === "backend" || type === "fullstack"
      ? {
          name: generator.toDatabaseName(projectName),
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
  };
}

module.exports = {
  GENERATED_ROOT,
  generateProject
};
