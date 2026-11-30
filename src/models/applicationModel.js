const mongoose = require("mongoose");

const statusHistorySchema = new mongoose.Schema(
  {
    from: {
      type: String,
      enum: [
        null,
        "applied",
        "screening",
        "interiew",
        "offer",
        "accepted",
        "Rejected",
        "Withdrawn",
      ],
      default: null,
    },
    to: {
      type: String,
      enum: [
        null,
        "applied",
        "screening",
        "interiew",
        "offer",
        "accepted",
        "Rejected",
        "Withdrawn",
      ],
      required: true,
    },
    at: {
      type: Date,
      default: Date.now(),
    },
    note: {
      type: String,
      trim: true,
      maxlength: 500,
    },
  },
  { _id: false },
);

const interviewSchema = new mongoose.Schema(
  {
    round: {
      type: Number,
      required: true,
    },
    type: {
      type: String,
      enum: ["phone", "technical", "hr", "onsite", "other"],
      required: true,
    },
    scheduledAt: {
      type: Date,
      required: true,
    },
    durationMin: {
      type: Number,
      min: 1,
    },
    mode: {
      type: String,
      enum: ["online", "offline"],
      default: "online",
    },
    locationOrLink: {
      type: String,
      trim: true,
    },
    interviewer: {
      type: String,
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
    },
    result: {
      type: String,
      enum: ["pending", "passed", "failed"],
      default: "pending",
    },
  },
  { timestamps: true },
);

const applicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    company: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    role: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    jobUrl: {
      type: String,
      trim: true,
    },
    jobUrlNormalized: {
      type: String,
    },
    location: {
      type: String,
      trim: true,
    },
    workMode: {
      type: String,
      enum: ["onsite", "remote", "hybrid"],
    },
    salaryMin: {
      type: Number,
      min: 0,
    },
    salaryMax: {
      type: Number,
      min: 0,
    },
    currency: {
      type: String,
      trim: true,
      uppercase: true,
      default: "INR",
    },
    source: {
      type: String,
      enum: ["linkedin", "referral", "company_site", "job_board", "other"],
      default: "other",
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },
    status: {
      type: String,
      enum: [
        "applied",
        "screening",
        "interview",
        "offer",
        "accepted",
        "rejected",
        "withdrawn",
      ],
      default: "applied",
    },
    appliedOn: {
      type: Date,
      default: Date.now,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
    tags: {
      type: [String],
      default: [],
    },
    jobDescription: {
      type: String,
      maxlength: 10000,
    },
    resumeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Resume",
      default: null,
    },
    archivedAt: {
      type: Date,
      default: null,
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
    interviews: {
      type: [interviewSchema],
      default: [],
    },
  },
  { timestamps: true },
);

applicationSchema.index({ userId: 1, status: 1, archivedAt: 1 });
applicationSchema.index({ userId: 1, appliedOn: -1 });
applicationSchema.index(
  { userId: 1, jobUrlNormalized: 1 },
  {
    unique: true,
    partialFilterExpression: { jobUrlNormalized: { $type: "string" } },
  },
);

const application = mongoose.model("Application", applicationSchema);

module.exports = application;
