const fs = require("fs");
const path = require("path");

const modelsDir = path.join(__dirname, "..", "models");

function isModuleFile(fileName) {
  return fileName.endsWith(".model.js") && fileName !== "example.model.js";
}

function loadModuleDefinition(fileName) {
  const modulePath = path.join(modelsDir, fileName);
  const definition = require(modulePath);

  if (!definition || !definition.key || !definition.routePath) {
    return null;
  }

  return definition;
}

function getAllModuleDefinitions() {
  return fs
    .readdirSync(modelsDir)
    .filter(isModuleFile)
    .map(loadModuleDefinition)
    .filter(Boolean)
    .sort((left, right) => left.key.localeCompare(right.key));
}

function getSelectedModuleDefinitions(selectedKeys) {
  const selected = new Set(selectedKeys || []);
  return getAllModuleDefinitions().filter((definition) => selected.has(definition.key));
}

module.exports = {
  getAllModuleDefinitions,
  getSelectedModuleDefinitions,
};
