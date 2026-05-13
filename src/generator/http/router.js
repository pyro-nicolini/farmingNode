const express = require("express");
const { generateProject } = require("./service");

function createGeneratorRouter() {
  const router = express.Router();

  router.post("/generate", async (req, res, next) => {
    try {
      const result = await generateProject(req.body || {});
      res.json(result);
    } catch (error) {
      next(error);
    }
  });

  return router;
}

module.exports = {
  createGeneratorRouter
};
