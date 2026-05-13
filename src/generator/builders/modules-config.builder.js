function buildCrudModulesJs(crudModules) {
  return "const crudModules = " + JSON.stringify(crudModules, null, 2) + ";\n\nmodule.exports = { crudModules };\n";
}

module.exports = {
  buildCrudModulesJs
};
