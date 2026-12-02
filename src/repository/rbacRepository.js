const User = require("../models/userModel");
const Application = require("../models/applicationModel");
const Resume = require("../models/resumeModel");

const findUsers = async (filter, { skip, limit }) => {
  const [users, total] = await Promise.all([
    User.find(filter)
      .select("-password")
      .sort("-createdAt")
      .skip(skip)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);
  return { users, total };
};

const findUserById = async (id) => {
  return await User.findById(id).select("-password");
};

const updateUserRoleById = async (id, role) => {
  return await User.findByIdAndUpdate(
    id,
    { role },
    { new: true, runValidators: true }
  ).select("-password");
};

const findStudentApplications = async (studentId) => {
  return await Application.find({ userId: studentId, archivedAt: null })
    .select("-jobDescription")
    .populate("resumeId", "title template")
    .sort("-appliedOn")
    .lean();
};

const findStudentResumes = async (studentId) => {
  return await Resume.find({ userId: studentId })
    .sort("-updatedAt")
    .lean();
};

const getPlatformStats = async () => {
  const [totalUsers, totalStudents, totalMentors, totalApplications, totalResumes] =
    await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "user" }),
      User.countDocuments({ role: "mentor" }),
      Application.countDocuments({ archivedAt: null }),
      Resume.countDocuments(),
    ]);

  return {
    totalUsers,
    totalStudents,
    totalMentors,
    totalApplications,
    totalResumes,
  };
};

module.exports = {
  findUsers,
  findUserById,
  updateUserRoleById,
  findStudentApplications,
  findStudentResumes,
  getPlatformStats,
};
