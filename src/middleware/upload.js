const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const multer = require("multer");
const { UPLOAD_DIR, MAX_UPLOAD_MB } = require("../config/envConfig");

const MIME_EXT_MAP = {
  "application/pdf": ".pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
  "image/png": ".png",
  "image/jpeg": ".jpg",
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const userDir = path.resolve(UPLOAD_DIR, String(req.user.sub));
    fs.mkdirSync(userDir, { recursive: true });
    cb(null, userDir);
  },
  filename: (req, file, cb) => {
    const ext = MIME_EXT_MAP[file.mimetype] || "";
    const storedName = `${crypto.randomBytes(16).toString("hex")}${ext}`;
    cb(null, storedName);
  },
});

const fileFilter = (req, file, cb) => {
  if (!MIME_EXT_MAP[file.mimetype]) {
    const err = new Error("Only PDF, DOCX, PNG, and JPG files are allowed");
    err.statusCode = 415;
    err.code = "UNSUPPORTED_TYPE";
    return cb(err);
  }
  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_UPLOAD_MB * 1024 * 1024,
  },
});

const uploadSingle = upload.single("file");

module.exports = { uploadSingle };
