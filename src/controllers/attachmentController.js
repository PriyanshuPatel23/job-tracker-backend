const fs = require("fs");
const {
  uploadAttachment,
  listAttachments,
  getAttachmentForDownload,
  removeAttachment,
} = require("../services/attachmentService");

const upload = async (req, res, next) => {
  try {
    const attachment = await uploadAttachment(
      req.params.id,
      req.user.sub,
      req.file,
      req.body.kind
    );
    return res.status(201).json({
      success: true,
      data: { attachment },
      error: {},
      message: "Attachment Uploaded Successfully",
    });
  } catch (error) {
    next(error);
  }
};

const list = async (req, res, next) => {
  try {
    const attachments = await listAttachments(req.params.id, req.user.sub);
    return res.status(200).json({
      success: true,
      data: { attachments },
      error: {},
      message: "Attachments Fetched Successfully",
    });
  } catch (error) {
    next(error);
  }
};

const download = async (req, res, next) => {
  try {
    const { attachment, filePath } = await getAttachmentForDownload(
      req.params.id,
      req.user.sub
    );

    const safeName = attachment.originalName.replace(/["\r\n]/g, "_");
    res.setHeader("Content-Type", attachment.mimeType);
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${safeName}"`
    );

    const stream = fs.createReadStream(filePath);
    stream.on("error", (err) => {
      if (!res.headersSent) next(err);
    });
    stream.pipe(res);
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    await removeAttachment(req.params.id, req.user.sub);
    return res.status(204).send();
  } catch (error) {
    next(error);
  }
};

module.exports = { upload, list, download, remove };
