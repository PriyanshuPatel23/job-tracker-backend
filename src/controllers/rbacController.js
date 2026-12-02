const {
  listUsers,
  changeUserRole,
  listStudents,
  getStudentApplications,
  getStudentResumes,
  fetchPlatformStats,
} = require("../services/rbacService");

const getAllUsers = async (req, res, next) => {
  try {
    const { users, meta } = await listUsers(req.query);
    return res.status(200).json({
      success: true,
      data: users,
      meta,
      error: {},
      message: "Users Fetched Successfully",
    });
  } catch (error) {
    next(error);
  }
};

const updateUserRole = async (req, res, next) => {
  try {
    const user = await changeUserRole(req.params.id, req.user.sub, req.body.role);
    return res.status(200).json({
      success: true,
      data: { user },
      error: {},
      message: "User Role Updated Successfully",
    });
  } catch (error) {
    next(error);
  }
};

const getStats = async (req, res, next) => {
  try {
    const stats = await fetchPlatformStats();
    return res.status(200).json({
      success: true,
      data: { stats },
      error: {},
      message: "Platform Stats Fetched Successfully",
    });
  } catch (error) {
    next(error);
  }
};

const getStudents = async (req, res, next) => {
  try {
    const { users, meta } = await listStudents(req.query);
    return res.status(200).json({
      success: true,
      data: users,
      meta,
      error: {},
      message: "Students Fetched Successfully",
    });
  } catch (error) {
    next(error);
  }
};

const reviewStudentApplications = async (req, res, next) => {
  try {
    const data = await getStudentApplications(req.params.studentId);
    return res.status(200).json({
      success: true,
      data,
      error: {},
      message: "Student Applications Fetched Successfully",
    });
  } catch (error) {
    next(error);
  }
};

const reviewStudentResumes = async (req, res, next) => {
  try {
    const data = await getStudentResumes(req.params.studentId);
    return res.status(200).json({
      success: true,
      data,
      error: {},
      message: "Student Resumes Fetched Successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllUsers,
  updateUserRole,
  getStats,
  getStudents,
  reviewStudentApplications,
  reviewStudentResumes,
};
