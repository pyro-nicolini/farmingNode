// Sistema de hooks/extensiones centralizado
const hooks = {
  afterCreate: {},
  afterUpdate: {},
  afterDelete: {},
};

function registerHook(type, entity, fn) {
  if (!hooks[type]) hooks[type] = {};
  hooks[type][entity] = fn;
}

async function runHook(type, entity, data) {
  if (hooks[type] && typeof hooks[type][entity] === "function") {
    return await hooks[type][entity](data);
  }
  return data;
}

module.exports = { hooks, registerHook, runHook };
