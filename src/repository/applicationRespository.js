const Application = require("../models/applicationModel");

const createApplication = async (data) => {
  try {
    return await Application.create(data);
  } catch (error) {
    throw error;
  }
};

const findApplicationById = async (id, userId) =>{
    try {
        return await Application.findOne({_id: id, userId});
    } catch (error) {
        throw error;
    }
}

const updateApplicationById = async (id, userId, updatedData) => {
  return await Application.findOneAndUpdate(
    { _id: id, userId },
    updatedData,
    { new: true, runValidators: true }
  );
};

const updateStatusAtomically = async (
  id,
  userId,
  currentStatus,
  nextStatus,
  historyEntry
) => {
  return await Application.findOneAndUpdate(
    { _id: id, userId, status: currentStatus, archivedAt: null },
    {
      $set: { status: nextStatus },
      $push: { statusHistory: historyEntry },
    },
    { new: true, runValidators: true }
  );
};

module.exports = {
  createApplication,
  findApplicationById,
  updateApplicationById,
  updateStatusAtomically,
};
