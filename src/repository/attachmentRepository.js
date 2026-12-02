const Attachment = require("../models/attachmentModel");

const createAttachment = async (data) => {
  return await Attachment.create(data);
};

const countApplicationAttachments = async (applicationId, userId) => {
  return await Attachment.countDocuments({ applicationId, userId });
};

const findAttachmentsByApplication = async (applicationId, userId) => {
  return await Attachment.find({ applicationId, userId })
    .sort("-createdAt")
    .lean();
};

const findAttachmentById = async (id, userId) => {
  return await Attachment.findOne({ _id: id, userId });
};

const deleteAttachmentById = async (id, userId) => {
  return await Attachment.findOneAndDelete({ _id: id, userId });
};

module.exports = {
  createAttachment,
  countApplicationAttachments,
  findAttachmentsByApplication,
  findAttachmentById,
  deleteAttachmentById,
};
