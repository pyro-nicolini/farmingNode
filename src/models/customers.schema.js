const Joi = require("joi");

// Esquema de validación para Customers
const customerSchema = Joi.object({
  name: Joi.string().max(160).required(),
  email: Joi.string().email().max(180).optional(),
  phone: Joi.string().max(60).optional(),
  status: Joi.string().valid("activo", "inactivo").default("activo"),
});

module.exports = customerSchema;
