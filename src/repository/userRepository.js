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

const findUserById = async (id) => {
  try {
    return await user.findById(id).select("-password");
  } catch (error) {
    throw error;
  }
};

const updateUserById = async (id, updatedData) => {
  try {
    return await user.findByIdAndUpdate(id, updatedData, {
      new: true,
      runValidators: true,
    }).select("-password");
  } catch (error) {
    throw error
  }
};

module.exports = {
  createUser,
  findUser,
  findUserById,
  updateUserById
};
