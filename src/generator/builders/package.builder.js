const { fileText } = require("../utils/project");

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
      bcryptjs: "^2.4.3",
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

Backend modular generado con Express, PostgreSQL, bcryptjs, cookie httpOnly, sesiones en DB, logs, imagenes, documentos y vista por cliente.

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


module.exports = {
  buildBackendPackageJson,
  buildBackendReadme
};
