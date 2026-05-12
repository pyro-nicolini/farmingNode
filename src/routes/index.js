// Archivo de ejemplo para rutas
const express = require("express");
const router = express.Router();

const customersRouter = require("./customers");
const productsRouter = require("./products");
const generatorController = require("../controllers/generator.controller");
router.use("/customers", customersRouter);
router.use("/products", productsRouter);
router.post("/generate", generatorController.generate);

router.get("/health", (req, res) => {
  res.json({
    ok: true,
    status: "healthy",
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
