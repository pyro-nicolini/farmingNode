// Servicio de ejemplo
module.exports = {
  getStatus: () => ({ status: "healthy", timestamp: new Date().toISOString() }),
};
