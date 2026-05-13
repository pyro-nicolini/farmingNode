const { fileText } = require("../utils/project");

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

module.exports = {
  frontendFiles
};
