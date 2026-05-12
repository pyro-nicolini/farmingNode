const express = require("express");

const router = express.Router();
const controller = require("../controllers/customers.controller");
const validate = require("../middlewares/validate");
const customerSchema = require("../models/customers.schema");
const authenticateJWT = require("../middlewares/auth");

router.get("/", authenticateJWT, controller.list);
router.get("/:id", authenticateJWT, controller.getById);
router.post("/", authenticateJWT, validate(customerSchema), controller.create);
router.put("/:id", authenticateJWT, validate(customerSchema), controller.update);
router.delete("/:id", authenticateJWT, controller.remove);

module.exports = router;
