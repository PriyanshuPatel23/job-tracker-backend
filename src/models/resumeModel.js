const mongoose = require("mongoose");

const resumeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    template: {
      type: String,
      enum: ["classic", "modern", "compact"],
      default: "classic",
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
    sections: {
      profile: {
        fullName: { type: String, trim: true },
        headline: { type: String, trim: true },
        email: { type: String, trim: true, lowercase: true },
        phone: { type: String, trim: true },
        location: { type: String, trim: true },
        links: [
          {
            _id: false,
            label: { type: String, trim: true },
            url: { type: String, trim: true },
          },
        ],
        summary: { type: String, trim: true },
      },
      education: [
        {
          institution: { type: String, trim: true, required: true },
          degree: { type: String, trim: true, required: true },
          field: { type: String, trim: true },
          startYear: { type: Number },
          endYear: { type: Number },
          grade: { type: String, trim: true },
        },
      ],
      experience: [
        {
          company: { type: String, trim: true, required: true },
          role: { type: String, trim: true, required: true },
          location: { type: String, trim: true },
          startDate: { type: Date },
          endDate: { type: Date },
          current: { type: Boolean, default: false },
          bullets: { type: [String], default: [] },
        },
      ],
      projects: [
        {
          name: { type: String, trim: true, required: true },
          link: { type: String, trim: true },
          techStack: { type: [String], default: [] },
          bullets: { type: [String], default: [] },
        },
      ],
      skills: [
        {
          category: { type: String, trim: true, required: true },
          items: { type: [String], default: [] },
        },
      ],
      certifications: [
        {
          name: { type: String, trim: true, required: true },
          issuer: { type: String, trim: true },
          year: { type: Number },
          link: { type: String, trim: true },
        },
      ],
    },
  },
  { timestamps: true },
);

const resume = mongoose.model("Resume", resumeSchema)

module.exports = resume;