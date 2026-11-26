const mongoose = require("mongoose");
const { MONGO_URI } = require("./envConfig");

const uri = MONGO_URI;

const ConnectDB = async () => {
  try {
    await mongoose.connect(uri);
    console.log("MongoDB Connection Succesfull");
  } catch (error) {
    console.log("MongoDB Connection Error", error);
  }
};

module.exports = {
  ConnectDB,
};
