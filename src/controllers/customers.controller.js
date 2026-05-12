const store = require("../services/inMemoryStore");
const { runHook } = require("../services/hooks.engine");
const { getPagination, getFilters } = require("../utils/pagination");

const allowedFields = ["name", "email", "phone", "status"];

module.exports = {
  async list(req, res, next) {
    try {
      const { limit, offset } = getPagination(req.query);
      const filters = getFilters(req.query, allowedFields);
      const data = store.list("customers", { filters, limit, offset });

      res.json({ ok: true, data });
    } catch (err) {
      next(err);
    }
  },

  async getById(req, res, next) {
    try {
      const customer = store.getById("customers", req.params.id);

      if (!customer) {
        return res
          .status(404)
          .json({ ok: false, error: req.t("errors.NO_ENCONTRADO") });
      }

      res.json({ ok: true, data: customer });
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const { name, email, phone, status } = req.body;
      const customer = store.create("customers", {
        name,
        email,
        phone,
        status,
      });

      await runHook("afterCreate", "customers", customer);
      res.status(201).json({ ok: true, data: customer });
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const { name, email, phone, status } = req.body;
      const customer = store.update("customers", req.params.id, {
        name,
        email,
        phone,
        status,
      });

      if (!customer) {
        return res
          .status(404)
          .json({ ok: false, error: req.t("errors.NO_ENCONTRADO") });
      }

      await runHook("afterUpdate", "customers", customer);
      res.json({ ok: true, data: customer });
    } catch (err) {
      next(err);
    }
  },

  async remove(req, res, next) {
    try {
      const customer = store.remove("customers", req.params.id);

      if (!customer) {
        return res
          .status(404)
          .json({ ok: false, error: req.t("errors.NO_ENCONTRADO") });
      }

      await runHook("afterDelete", "customers", customer);
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  },
};
