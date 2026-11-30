const express = require("express");
const { healthCheck } = require("../../controllers/healthCheck");
const {
  userValidationSchema,
  loginValidationSchema,
  updateMeSchema,
} = require("../../middleware/authValidator");
const {
  register,
  login,
  getMe,
  userUpdate,
} = require("../../controllers/userController");
const { authentication } = require("../../middleware/authJwt");
const { validate } = require("../../middleware/validate");
const {
  createApplicationSchema,
  updateApplicationSchema,
  updateStatusSchema,
} = require("../../middleware/applicationValidator");
const {
  create,
  getOne,
  update,
  archive,
  updateStatus,
  getHistory,
} = require("../../controllers/applicationController");

const router = express.Router();

//health check
router.get("/healthCheck", healthCheck);

//auth routes
router.post("/register", validate(userValidationSchema), register);
router.get("/me", authentication, getMe);
router.patch("/me", authentication, validate(updateMeSchema), userUpdate);
router.post("/login", validate(loginValidationSchema), login);

//application routes
router.post(
  "/applications",
  authentication,
  validate(createApplicationSchema),
  create,
);
router.get("/applications/:id", authentication, getOne);
router.patch(
  "/applications/:id",
  authentication,
  validate(updateApplicationSchema),
  update,
);
router.patch(
  "/applications/:id/status",
  authentication,
  validate(updateStatusSchema),
  updateStatus,
);
router.get("/applications/:id/history", authentication, getHistory);
router.delete("/applications/:id", authentication, archive);
router.get("/applications", authentication, validate(listApplicationsSchema, "query"), list);

module.exports = router;
