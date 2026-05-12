// Ejemplo de hook: afterCreate
module.exports = {
  afterCreate: async (entity, data) => {
    // Lógica personalizada después de crear una entidad
    // Por ejemplo: enviar notificación, log, etc.
    return data;
  },
};
