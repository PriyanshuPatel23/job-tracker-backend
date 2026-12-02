const {
  findUsers,
  findUserById,
  updateUserRoleById,
  findStudentApplications,
  findStudentResumes,
  getPlatformStats,
} = require("../repository/rbacRepository");

const makeError = (message, statusCode, code) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  err.code = code;
  return err;
};

const listUsers = async ({ role, page = 1, limit = 20 }) => {
  const filter = {};
  if (role) filter.role = role;

  const skip = (page - 1) * limit;
  const { users, total } = await findUsers(filter, { skip, limit });

  return {
    users,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const changeUserRole = async (targetUserId, currentAdminId, role) => {
  if (String(targetUserId) === String(currentAdminId)) {
    throw makeError(
      "Admins cannot change their own role",
      400,
      "VALIDATION_ERROR"
    );
  }

  const updated = await updateUserRoleById(targetUserId, role);
  if (!updated) throw makeError("User not found", 404, "NOT_FOUND");

  return updated;
};

const listStudents = async ({ page = 1, limit = 20 }) => {
  return await listUsers({ role: "user", page, limit });
};

const getStudentApplications = async (studentId) => {
  const student = await findUserById(studentId);
  if (!student || student.role !== "user") {
    throw makeError("Student not found", 404, "NOT_FOUND");
  }

  const applications = await findStudentApplications(studentId);
  return { student, applications };
};

const getStudentResumes = async (studentId) => {
  const student = await findUserById(studentId);
  if (!student || student.role !== "user") {
    throw makeError("Student not found", 404, "NOT_FOUND");
  }

  const resumes = await findStudentResumes(studentId);
  return { student, resumes };
};

const fetchPlatformStats = async () => {
  return await getPlatformStats();
};

module.exports = {
  listUsers,
  changeUserRole,
  listStudents,
  getStudentApplications,
  getStudentResumes,
  fetchPlatformStats,
};
