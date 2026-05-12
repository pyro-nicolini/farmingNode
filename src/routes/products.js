const express = require("express");

const router = express.Router();
const controller = require("../controllers/products.controller");
const validate = require("../middlewares/validate");
const productSchema = require("../models/products.schema");
const authenticateJWT = require("../middlewares/auth");

router.get("/", authenticateJWT, controller.list);
router.get("/:id", authenticateJWT, controller.getById);
router.post("/", authenticateJWT, validate(productSchema), controller.create);
router.put("/:id", authenticateJWT, validate(productSchema), controller.update);
router.delete("/:id", authenticateJWT, controller.remove);

module.exports = router;
