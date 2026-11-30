const Joi = require("joi");

const userValidationSchema = Joi.object({
  name: Joi.string().min(3).max(30).required(),
  email: Joi.string().trim().lowercase().email().required(),
  password: Joi.string()
    .min(8)
    .pattern(/^(?=.*[A-Za-z])(?=.*\d)/)
    .required(),
});

const loginValidationSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().required(),
  password: Joi.string()
    .min(8)
    .pattern(/^(?=.*[A-Za-z])(?=.*\d)/)
    .required(),
});

const updateMeSchema = Joi.object({
  name: Joi.string().trim().min(3).max(30),
  email: Joi.string().trim().lowercase().email(),
}).min(1);

module.exports = { userValidationSchema, loginValidationSchema, updateMeSchema };
