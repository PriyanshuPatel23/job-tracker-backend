const mongoose = require("mongoose");

const userModel = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["user", "mentor", "admin"],
      default: "user",
    },
  },
  { timestamps: true },
);

const user = mongoose.model("User", userModel);

module.exports = user