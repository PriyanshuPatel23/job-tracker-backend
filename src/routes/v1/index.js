const express = require("express");
const { healthCheck } = require("../../controllers/healthCheck");
const { validate, userValidationSchema, loginValidationSchema } = require("../../middleware/authValidator");
const { register, login } = require("../../controllers/userController");

const router = express.Router();

router.get("/healthCheck", healthCheck);
router.post("/register",validate(userValidationSchema), register);
router.post("/login", validate(loginValidationSchema), login);

module.exports = router;