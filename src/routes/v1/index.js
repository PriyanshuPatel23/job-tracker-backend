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
  listApplicationsSchema,
  createInterviewSchema,
  updateInterviewSchema,
} = require("../../middleware/applicationValidator");
const {
  create,
  getOne,
  update,
  archive,
  updateStatus,
  getHistory,
  list,
  createInterview,
  getInterviews,
  updateInterview,
  deleteInterview,
  attachResume,
  detachResume,
  exportCsv,
} = require("../../controllers/applicationController");
const {
  createResumeSchema,
  updateResumeSchema,
  attachResumeSchema,
} = require("../../middleware/resumeValidator");
const {
  create: createResumeCtrl,
  list: listResumesCtrl,
  getOne: getResumeCtrl,
  update: updateResumeCtrl,
  remove: removeResumeCtrl,
} = require("../../controllers/resumeController");
const { uploadSingle } = require("../../middleware/upload");
const {
  upload: uploadAttachmentCtrl,
  list: listAttachmentsCtrl,
  download: downloadAttachmentCtrl,
  remove: deleteAttachmentCtrl,
} = require("../../controllers/attachmentController");
const { authorize } = require("../../middleware/authorize");
const {
  updateRoleSchema,
  listUsersQuerySchema,
} = require("../../middleware/rbacValidator");
const {
  getAllUsers,
  updateUserRole,
  getStats,
  getStudents,
  reviewStudentApplications,
  reviewStudentResumes,
} = require("../../controllers/rbacController");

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
router.get(
  "/applications/export.csv",
  authentication,
  validate(listApplicationsSchema, "query"),
  exportCsv,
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

//interview routes
router.post(
  "/applications/:id/interviews",
  authentication,
  validate(createInterviewSchema),
  createInterview,
);
router.get("/applications/:id/interviews", authentication, getInterviews);
router.patch(
  "/applications/:id/interviews/:interviewId",
  authentication,
  validate(updateInterviewSchema),
  updateInterview,
);
router.delete(
  "/applications/:id/interviews/:interviewId",
  authentication,
  deleteInterview,
);


// Resume routes
router.post("/resumes", authentication, validate(createResumeSchema), createResumeCtrl);
router.get("/resumes", authentication, listResumesCtrl);
router.get("/resumes/:id", authentication, getResumeCtrl);
router.patch("/resumes/:id", authentication, validate(updateResumeSchema), updateResumeCtrl);
router.delete("/resumes/:id", authentication, removeResumeCtrl);

// Attach / detach resume on application
router.put("/applications/:id/resume", authentication, validate(attachResumeSchema), attachResume);
router.delete("/applications/:id/resume", authentication, detachResume);

// Attachment routes
router.post(
  "/applications/:id/attachments",
  authentication,
  uploadSingle,
  uploadAttachmentCtrl,
);
router.get("/applications/:id/attachments", authentication, listAttachmentsCtrl);
router.get("/attachments/:id/download", authentication, downloadAttachmentCtrl);
router.delete("/attachments/:id", authentication, deleteAttachmentCtrl);

// Mentor routes (read-only review for mentor & admin)
router.get(
  "/mentor/students",
  authentication,
  authorize("mentor", "admin"),
  validate(listUsersQuerySchema, "query"),
  getStudents,
);
router.get(
  "/mentor/students/:studentId/applications",
  authentication,
  authorize("mentor", "admin"),
  reviewStudentApplications,
);
router.get(
  "/mentor/students/:studentId/resumes",
  authentication,
  authorize("mentor", "admin"),
  reviewStudentResumes,
);

// Admin routes (admin only)
router.get(
  "/admin/users",
  authentication,
  authorize("admin"),
  validate(listUsersQuerySchema, "query"),
  getAllUsers,
);
router.patch(
  "/admin/users/:id/role",
  authentication,
  authorize("admin"),
  validate(updateRoleSchema),
  updateUserRole,
);
router.get("/admin/stats", authentication, authorize("admin"), getStats);

module.exports = router;
