const {
  createResume,
  findResumesByUser,
  findResumeById,
  clearDefaultResume,
  countUserResumes,
  updateResumeById,
  deleteResumeById,
  findMostRecentResume,
  detachResumeFromAllApps,
} = require("../repository/resumeRepository");

const makeError = (message, statusCode, code) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  err.code = code;
  return err;
};

const addResume = async (userId, data) => {
  const count = await countUserResumes(userId);
  const shouldBeDefault = count === 0 || data.isDefault === true;

  if (shouldBeDefault && count > 0) {
    await clearDefaultResume(userId);
  }

  return await createResume({
    ...data,
    userId,
    isDefault: shouldBeDefault,
  });
};

const listResumes = async (userId) => {
  return await findResumesByUser(userId);
};

const getResume = async (id, userId) => {
  const resume = await findResumeById(id, userId);
  if (!resume) throw makeError("Resume not found", 404, "NOT_FOUND");
  return resume;
};

const editResume = async (id, userId, data) => {
  const existing = await findResumeById(id, userId);
  if (!existing) throw makeError("Resume not found", 404, "NOT_FOUND");

  if (data.isDefault === true) {
    await clearDefaultResume(userId);
  }

  return await updateResumeById(id, userId, data);
};

const removeResume = async (id, userId) => {
  const deleted = await deleteResumeById(id, userId);
  if (!deleted) throw makeError("Resume not found", 404, "NOT_FOUND");

  await detachResumeFromAllApps(userId, id);

  if (deleted.isDefault) {
    const next = await findMostRecentResume(userId);
    if (next) {
      next.isDefault = true;
      await next.save();
    }
  }
};

module.exports = {
  addResume,
  listResumes,
  getResume,
  editResume,
  removeResume,
};