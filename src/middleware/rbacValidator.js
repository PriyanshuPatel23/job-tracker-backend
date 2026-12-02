const Joi = require("joi");

const updateRoleSchema = Joi.object({
  role: Joi.string().valid("user", "mentor", "admin").required(),
});

const listUsersQuerySchema = Joi.object({
  role: Joi.string().valid("user", "mentor", "admin"),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
});

module.exports = { updateRoleSchema, listUsersQuerySchema };
