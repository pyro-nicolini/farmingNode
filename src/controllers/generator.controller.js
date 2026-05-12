const { generateProject } = require("../services/generator.service");

async function generate(req, res, next) {
  try {
    const result = generateProject(req.body || {});
    res.status(201).json(result);
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({
        ok: false,
        error: err.message,
        code: err.code || "GENERATOR_ERROR",
      });
    }

    next(err);
  }
}

module.exports = { generate };
