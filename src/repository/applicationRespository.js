const Application = require("../models/applicationModel");

const createApplication = async (data) => {
  try {
    return await Application.create(data);
  } catch (error) {
    throw error;
  }
};

const findApplicationById = async (id, userId) => {
  try {
    return await Application.findOne({ _id: id, userId });
  } catch (error) {
    throw error;
  }
};

const updateApplicationById = async (id, userId, updatedData) => {
  try {
    return await Application.findOneAndUpdate(
      { _id: id, userId },
      updatedData,
      {
        new: true,
        runValidators: true,
      },
    );
  } catch (error) {
    throw error;
  }
};

const updateStatusAtomically = async (
  id,
  userId,
  currentStatus,
  nextStatus,
  historyEntry,
) => {
  try {
    return await Application.findOneAndUpdate(
      { _id: id, userId, status: currentStatus, archivedAt: null },
      {
        $set: { status: nextStatus },
        $push: { statusHistory: historyEntry },
      },
      { new: true, runValidators: true },
    );
  } catch (error) {
    throw error;
  }
};

const findApplications = async (filter, { sort, skip, limit }) => {
  try {
    const [applications, total] = await Promise.all([
      Application.find(filter)
        .select("-statusHistory -jobDescription")
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
    ]);
    return { applications, total };
  } catch (error) {
    throw error;
  }
};

module.exports = {
  createApplication,
  findApplicationById,
  updateApplicationById,
  updateStatusAtomically,
  findApplications
};
