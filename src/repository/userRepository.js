const user = require("../models/userModel");

const createUser = async (userData) => {
  try {
    let response = await user.create(userData);
    return response;
  } catch (error) {
    throw error;
  }
};

const findUser = async (userEmail) => {
  try {
    let response = await user.findOne({
      email: userEmail,
    });
    return response;
  } catch (error) {
    throw error;
  }
};

module.exports = {
  createUser,
  findUser,
};
