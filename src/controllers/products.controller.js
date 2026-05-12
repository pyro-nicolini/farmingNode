const store = require("../services/inMemoryStore");
const { runHook } = require("../services/hooks.engine");
const { getPagination, getFilters } = require("../utils/pagination");

const allowedFields = ["name", "description", "price_net", "stock", "status"];

module.exports = {
  async list(req, res, next) {
    try {
      const { limit, offset } = getPagination(req.query);
      const filters = getFilters(req.query, allowedFields);
      const data = store.list("products", { filters, limit, offset });

      res.json({ ok: true, data });
    } catch (err) {
      next(err);
    }
  },

  async getById(req, res, next) {
    try {
      const product = store.getById("products", req.params.id);

      if (!product) {
        return res
          .status(404)
          .json({ ok: false, error: req.t("errors.NO_ENCONTRADO") });
      }

      res.json({ ok: true, data: product });
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const { name, description, price_net, stock, status } = req.body;
      const product = store.create("products", {
        name,
        description,
        price_net,
        stock,
        status,
      });

      await runHook("afterCreate", "products", product);
      res.status(201).json({ ok: true, data: product });
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const { name, description, price_net, stock, status } = req.body;
      const product = store.update("products", req.params.id, {
        name,
        description,
        price_net,
        stock,
        status,
      });

      if (!product) {
        return res
          .status(404)
          .json({ ok: false, error: req.t("errors.NO_ENCONTRADO") });
      }

      await runHook("afterUpdate", "products", product);
      res.json({ ok: true, data: product });
    } catch (err) {
      next(err);
    }
  },

  async remove(req, res, next) {
    try {
      const product = store.remove("products", req.params.id);

      if (!product) {
        return res
          .status(404)
          .json({ ok: false, error: req.t("errors.NO_ENCONTRADO") });
      }

      await runHook("afterDelete", "products", product);
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  },
};
