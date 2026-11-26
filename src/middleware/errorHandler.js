const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  if (err.statusCode) {
    const errorBody = {
      code: err.code || "ERROR",
      message: err.message || "Request failed",
    };
    if (err.details) {
      errorBody.details = err.details;
    }
    return res.status(err.statusCode).json({
      success: false,
      error: errorBody,
    });
  }

  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      error: {
        code: "INVALID_ID",
        message: `Invalid ${err.path || "resource"} id`,
      },
    });
  }

  if (err.name === "ValidationError") {
    const details = Object.values(err.errors || {}).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return res.status(400).json({
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Validation failed",
        details,
      },
    });
  }

  if (err.code === 11000) {
    const keys = Object.keys(err.keyPattern || {});
    let code = "CONFLICT";
    let message = "Duplicate value already exists";

    if (keys.includes("email")) {
      code = "EMAIL_TAKEN";
      message = "Email is already registered";
    } else if (keys.includes("jobUrlNormalized")) {
      code = "DUPLICATE_APPLICATION";
      message = "Application with this job URL already exists";
    }

    return res.status(409).json({
      success: false,
      error: { code, message },
    });
  }

  if (err.name === "TokenExpiredError") {
    return res.status(401).json({
      success: false,
      error: {
        code: "TOKEN_EXPIRED",
        message: "Access token expired",
      },
    });
  }

  if (err.name === "JsonWebTokenError") {
    return res.status(401).json({
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "Invalid access token",
      },
    });
  }

  if (err.name === "MulterError") {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({
        success: false,
        error: {
          code: "FILE_TOO_LARGE",
          message: "Uploaded file exceeds size limit",
        },
      });
    }
    return res.status(400).json({
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: err.message || "File upload error",
      },
    });
  }

  if (err.type === "entity.parse.failed" || (err.status === 400 && "body" in err)) {
    return res.status(400).json({
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid JSON payload",
      },
    });
  }

  console.error(err);
  return res.status(500).json({
    success: false,
    error: {
      code: "INTERNAL_ERROR",
      message: "Internal Server Error",
    },
  });
};

module.exports = errorHandler;
