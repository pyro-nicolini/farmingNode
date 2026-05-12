const Joi = require("joi");

// Esquema de validación para Products
const productSchema = Joi.object({
  name: Joi.string().max(160).required(),
  description: Joi.string().allow("").optional(),
  price_net: Joi.number().min(0).default(0),
  stock: Joi.number().min(0).default(0),
  status: Joi.string().valid("activo", "inactivo").default("activo"),
});

module.exports = productSchema;
