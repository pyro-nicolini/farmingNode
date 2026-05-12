// Utilidad para paginación y filtros
function getPagination(query) {
  const limit = Math.max(1, Math.min(100, parseInt(query.limit) || 20));
  const offset = Math.max(0, parseInt(query.offset) || 0);
  return { limit, offset };
}

function getFilters(query, allowedFields) {
  const filters = {};
  for (const key of allowedFields) {
    if (query[key] !== undefined) filters[key] = query[key];
  }
  return filters;
}

module.exports = { getPagination, getFilters };
