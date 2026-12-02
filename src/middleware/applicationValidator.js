const Joi = require("joi");

const baseFields = {
  jobUrl: Joi.string().trim().uri({ scheme: ["http", "https"] }).max(2048),
  location: Joi.string().trim(),
  workMode: Joi.string().valid("onsite", "remote", "hybrid"),
  salaryMin: Joi.number().min(0),
  salaryMax: Joi.number().min(0),
  currency: Joi.string().trim().uppercase(),
  source: Joi.string().valid("linkedin", "referral", "company_site", "job_board", "other"),
  priority: Joi.string().valid("low", "medium", "high"),
  appliedOn: Joi.date().iso(),
  notes: Joi.string().trim().max(2000),
  tags: Joi.array().items(Joi.string().trim().lowercase()).max(10),
  jobDescription: Joi.string().max(10000),
};

const createApplicationSchema = Joi.object({
  company: Joi.string().trim().min(1).max(100).required(),
  role: Joi.string().trim().min(1).max(100).required(),
  ...baseFields,
});

const updateApplicationSchema = Joi.object({
  company: Joi.string().trim().min(1).max(100),
  role: Joi.string().trim().min(1).max(100),
  ...baseFields,
}).min(1);

const updateStatusSchema = Joi.object({
  status: Joi.string()
    .valid(
      "applied",
      "screening",
      "interview",
      "offer",
      "accepted",
      "rejected",
      "withdrawn"
    )
    .required(),
  note: Joi.string().trim().max(500),
  at: Joi.date().iso(),
});

const listApplicationsSchema = Joi.object({
  status: Joi.string().trim(),
  q: Joi.string().trim().max(100),
  tag: Joi.string().trim().lowercase(),
  source: Joi.string().valid("linkedin", "referral", "company_site", "job_board", "other"),
  priority: Joi.string().valid("low", "medium", "high"),
  from: Joi.date().iso(),
  to: Joi.date().iso(),
  hasResume: Joi.string().valid("true", "false"),
  archived: Joi.string().valid("false", "true", "all").default("false"),
  sort: Joi.string()
    .valid("appliedOn", "-appliedOn", "company", "-company", "-updatedAt")
    .default("-appliedOn"),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
});

const createInterviewSchema = Joi.object({
  type: Joi.string()
    .valid("phone", "technical", "hr", "onsite", "other")
    .required(),
  scheduledAt: Joi.date().iso().required(),
  durationMin: Joi.number().integer().min(1),
  mode: Joi.string().valid("online", "offline").default("online"),
  locationOrLink: Joi.string().trim(),
  interviewer: Joi.string().trim(),
  notes: Joi.string().trim(),
});

const updateInterviewSchema = Joi.object({
  type: Joi.string().valid("phone", "technical", "hr", "onsite", "other"),
  scheduledAt: Joi.date().iso(),
  durationMin: Joi.number().integer().min(1),
  mode: Joi.string().valid("online", "offline"),
  locationOrLink: Joi.string().trim(),
  interviewer: Joi.string().trim(),
  notes: Joi.string().trim(),
  result: Joi.string().valid("pending", "passed", "failed"),
}).min(1);

module.exports = {
  createApplicationSchema,
  updateApplicationSchema,
  updateStatusSchema,
  listApplicationsSchema,
  createInterviewSchema,
  updateInterviewSchema,
};