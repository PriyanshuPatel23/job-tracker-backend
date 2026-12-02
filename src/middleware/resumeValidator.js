const Joi = require("joi");

const httpUrl = Joi.string().trim().uri({ scheme: ["http", "https"] });

const sectionsSchema = Joi.object({
  profile: Joi.object({
    fullName: Joi.string().trim().required(),
    headline: Joi.string().trim().allow(""),
    email: Joi.string().trim().lowercase().email().allow(""),
    phone: Joi.string().trim().allow(""),
    location: Joi.string().trim().allow(""),
    links: Joi.array()
      .items(
        Joi.object({
          label: Joi.string().trim().required(),
          url: httpUrl.required(),
        })
      )
      .max(10),
    summary: Joi.string().trim().max(2000).allow(""),
  }),

  education: Joi.array()
    .items(
      Joi.object({
        institution: Joi.string().trim().required(),
        degree: Joi.string().trim().required(),
        field: Joi.string().trim().allow(""),
        startYear: Joi.number().integer().min(1950).max(2100),
        endYear: Joi.number().integer().min(1950).max(2100),
        grade: Joi.string().trim().allow(""),
      })
    )
    .max(20),

  experience: Joi.array()
    .items(
      Joi.object({
        company: Joi.string().trim().required(),
        role: Joi.string().trim().required(),
        location: Joi.string().trim().allow(""),
        startDate: Joi.date().iso(),
        endDate: Joi.date().iso().allow(null),
        current: Joi.boolean().default(false),
        bullets: Joi.array().items(Joi.string().trim().max(300)).max(8),
      })
    )
    .max(20),

  projects: Joi.array()
    .items(
      Joi.object({
        name: Joi.string().trim().required(),
        link: httpUrl.allow(""),
        techStack: Joi.array().items(Joi.string().trim()).max(20),
        bullets: Joi.array().items(Joi.string().trim().max(300)).max(8),
      })
    )
    .max(20),

  skills: Joi.array()
    .items(
      Joi.object({
        category: Joi.string().trim().required(),
        items: Joi.array().items(Joi.string().trim()).max(30),
      })
    )
    .max(20),

  certifications: Joi.array()
    .items(
      Joi.object({
        name: Joi.string().trim().required(),
        issuer: Joi.string().trim().allow(""),
        year: Joi.number().integer().min(1950).max(2100),
        link: httpUrl.allow(""),
      })
    )
    .max(20),
});

const createResumeSchema = Joi.object({
  title: Joi.string().trim().min(1).max(100).required(),
  template: Joi.string().valid("classic", "modern", "compact").default("classic"),
  isDefault: Joi.boolean(),
  sections: sectionsSchema,
});

const updateResumeSchema = Joi.object({
  title: Joi.string().trim().min(1).max(100),
  template: Joi.string().valid("classic", "modern", "compact"),
  isDefault: Joi.boolean(),
  sections: sectionsSchema,
}).min(1);

const attachResumeSchema = Joi.object({
  resumeId: Joi.string().trim().hex().length(24).required(),
});

module.exports = {
  createResumeSchema,
  updateResumeSchema,
  attachResumeSchema,
};