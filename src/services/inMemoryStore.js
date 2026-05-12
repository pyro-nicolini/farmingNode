const collections = {
  customers: [],
  products: [],
};

const nextIds = {
  customers: 1,
  products: 1,
};

function ensureCollection(name) {
  if (!collections[name]) {
    collections[name] = [];
    nextIds[name] = 1;
  }

  return collections[name];
}

function list(name, { filters = {}, limit = 20, offset = 0 } = {}) {
  const collection = ensureCollection(name);

  return collection
    .filter((item) =>
      Object.entries(filters).every(
        ([key, value]) => String(item[key]) === String(value),
      ),
    )
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(offset, offset + limit);
}

function getById(name, id) {
  const collection = ensureCollection(name);
  return collection.find((item) => String(item.id) === String(id)) || null;
}

function create(name, data) {
  const collection = ensureCollection(name);
  const now = new Date().toISOString();
  const record = {
    id: nextIds[name]++,
    ...data,
    created_at: now,
    updated_at: now,
  };

  collection.push(record);
  return record;
}

function update(name, id, data) {
  const collection = ensureCollection(name);
  const index = collection.findIndex((item) => String(item.id) === String(id));

  if (index === -1) return null;

  const updated = {
    ...collection[index],
    ...data,
    id: collection[index].id,
    created_at: collection[index].created_at,
    updated_at: new Date().toISOString(),
  };

  collection[index] = updated;
  return updated;
}

function remove(name, id) {
  const collection = ensureCollection(name);
  const index = collection.findIndex((item) => String(item.id) === String(id));

  if (index === -1) return null;

  const [deleted] = collection.splice(index, 1);
  return deleted;
}

module.exports = {
  list,
  getById,
  create,
  update,
  remove,
};
