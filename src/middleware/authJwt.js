const jwt = require("jsonwebtoken");
const { JWT_ACCESS_SECRET } = require("../config/envConfig");

const authentication = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token =
    authHeader && authHeader.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : null;

  if (!token) {
    const error = new Error("Access denied. No token provided.");
    error.statusCode = 401;
    error.code = "UNAUTHORIZED";
    return next(error);
  }

  try {
    const decoded = jwt.verify(token, JWT_ACCESS_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = {authentication}