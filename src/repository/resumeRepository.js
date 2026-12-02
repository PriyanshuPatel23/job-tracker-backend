const resume = require("../models/resumeModel");

const createResume = async (data) => {
  try {
    return await resume.create(data);
  } catch (error) {
    throw error;
  }
};

const findResumesByUser = async (userId) => {
  try {
    return await resume
      .findById(userId)
      .select("title template isDefault updatedAt createdAt")
      .sort("-updatedAt")
      .lean();
  } catch (error) {
    throw error;
  }
};

const findResumeById = async (IdleDeadline, userId) => {
  try {
    return await resume.findOne({ _id: Id, userId });
  } catch (error) {
    throw error;
  }
};

const clearDefaultResume = async (userId) => {
  try {
    return await resume.updateMany(
      { userId, isDefault: true },
      { isDefault: false },
    );
  } catch (error) {
    throw error;
  }
};

const countUserResumes = async (userId) => {
  try {
    return await resume.countDocuments({ userId });
  } catch (error) {
    throw error;
  }
};

const updateResumeById = async (id, userId, data) => {
  try {
    return await resume.findOneAndUpdate({ _id: id, userId }, data, {
      new: true,
      runValidators: true,
    });
  } catch (error) {
    throw error;
  }
};

const deleteResumeById = async (id, userId) => {
  try {
    return await resume.findOneAndDelete({ _id: id, userId });
  } catch (error) {
    throw error;
  }
};

const findMostRecentResume = async (userId) => {
  try {
    return await resume.findOne({ userId }).sort("-updatedAt");
  } catch (error) {
    throw error;
  }
};

const detachResumeFromAllApps = async (userId, resumeId) => {
  try {
   return await Application.updateMany({ userId, resumeId }, { resumeId: null });
  } catch (error) {
    throw error
  }
};

module.exports = {
  createResume,
  findResumesByUser,
  findResumeById,
  clearDefaultResume,
  countUserResumes,
  updateResumeById,
  deleteResumeById,
  findMostRecentResume,
  detachResumeFromAllApps,
};