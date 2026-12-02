const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user || !allowedRoles.includes(req.user.role)) {
    const error = new Error("Forbidden: insufficient permissions");
    error.statusCode = 403;
    error.code = "FORBIDDEN";
    return next(error);
  }
  next();
};

module.exports = { authorize };
