const fs = require("fs");
const path = require("path");
const { UPLOAD_DIR } = require("../config/envConfig");
const { findApplicationById } = require("../repository/applicationRespository");
const {
  createAttachment,
  countApplicationAttachments,
  findAttachmentsByApplication,
  findAttachmentById,
  deleteAttachmentById,
} = require("../repository/attachmentRepository");

const ALLOWED_KINDS = ["cover_letter", "offer_letter", "other"];
const MAX_ATTACHMENTS_PER_APP = 10;

const makeError = (message, statusCode, code) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  err.code = code;
  return err;
};

const safeUnlink = (filePath) => {
  if (!filePath) return;
  fs.unlink(filePath, (err) => {
    if (err && err.code !== "ENOENT") {
      console.error("Failed to delete file:", filePath, err);
    }
  });
};

const uploadAttachment = async (applicationId, userId, file, kind = "other") => {
  if (!file) {
    throw makeError("File is required", 400, "VALIDATION_ERROR");
  }

  try {
    if (!ALLOWED_KINDS.includes(kind)) {
      throw makeError(
        "kind must be cover_letter, offer_letter, or other",
        400,
        "VALIDATION_ERROR"
      );
    }

    const app = await findApplicationById(applicationId, userId);
    if (!app) throw makeError("Application not found", 404, "NOT_FOUND");
    if (app.archivedAt) {
      throw makeError(
        "Archived application cannot be modified",
        409,
        "APPLICATION_ARCHIVED"
      );
    }

    const count = await countApplicationAttachments(applicationId, userId);
    if (count >= MAX_ATTACHMENTS_PER_APP) {
      throw makeError(
        `Maximum ${MAX_ATTACHMENTS_PER_APP} attachments allowed per application`,
        400,
        "VALIDATION_ERROR"
      );
    }

    return await createAttachment({
      userId,
      applicationId,
      kind,
      originalName: file.originalname,
      storedName: file.filename,
      mimeType: file.mimetype,
      sizeBytes: file.size,
    });
  } catch (error) {
    safeUnlink(file.path);
    throw error;
  }
};

const listAttachments = async (applicationId, userId) => {
  const app = await findApplicationById(applicationId, userId);
  if (!app) throw makeError("Application not found", 404, "NOT_FOUND");

  return await findAttachmentsByApplication(applicationId, userId);
};

const getAttachmentForDownload = async (id, userId) => {
  const attachment = await findAttachmentById(id, userId);
  if (!attachment) throw makeError("Attachment not found", 404, "NOT_FOUND");

  const filePath = path.resolve(
    UPLOAD_DIR,
    String(userId),
    attachment.storedName
  );
  if (!fs.existsSync(filePath)) {
    throw makeError("Attachment file not found on disk", 404, "NOT_FOUND");
  }

  return { attachment, filePath };
};

const removeAttachment = async (id, userId) => {
  const deleted = await deleteAttachmentById(id, userId);
  if (!deleted) throw makeError("Attachment not found", 404, "NOT_FOUND");

  const filePath = path.resolve(
    UPLOAD_DIR,
    String(userId),
    deleted.storedName
  );
  safeUnlink(filePath);
};

module.exports = {
  uploadAttachment,
  listAttachments,
  getAttachmentForDownload,
  removeAttachment,
};
