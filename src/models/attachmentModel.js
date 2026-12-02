const mongoose = require("mongoose");

const attachmentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: true,
    },
    kind: {
      type: String,
      enum: ["cover_letter", "offer_letter", "other"],
      default: "other",
    },
    originalName: {
      type: String,
      required: true,
      trim: true,
    },
    storedName: {
      type: String,
      required: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    sizeBytes: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true }
);

attachmentSchema.index({ userId: 1, applicationId: 1, createdAt: -1 });

const Attachment = mongoose.model("Attachment", attachmentSchema);

module.exports = Attachment;
