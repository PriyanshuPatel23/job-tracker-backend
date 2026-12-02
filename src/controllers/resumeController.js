const {
  addResume,
  listResumes,
  getResume,
  editResume,
  removeResume,
} = require("../services/resumeService");

const create = async (req, res, next) => {
  try {
    const resume = await addResume(req.user.sub, req.body);
    return res.status(201).json({
      success: true,
      data: { resume },
      error: {},
      message: "Resume Created Successfully",
    });
  } catch (error) {
    next(error);
  }
};

const list = async (req, res, next) => {
  try {
    const resumes = await listResumes(req.user.sub);
    return res.status(200).json({
      success: true,
      data: { resumes },
      error: {},
      message: "Resumes Fetched Successfully",
    });
  } catch (error) {
    next(error);
  }
};

const getOne = async (req, res, next) => {
  try {
    const resume = await getResume(req.params.id, req.user.sub);
    return res.status(200).json({
      success: true,
      data: { resume },
      error: {},
      message: "Resume Fetched Successfully",
    });
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const resume = await editResume(req.params.id, req.user.sub, req.body);
    return res.status(200).json({
      success: true,
      data: { resume },
      error: {},
      message: "Resume Updated Successfully",
    });
  } catch (error) {
    next(error);
  }
};

const remove = async (req, res, next) => {
  try {
    await removeResume(req.params.id, req.user.sub);
    return res.status(204).send();
  } catch (error) {
    next(error);
  }
};

module.exports = { create, list, getOne, update, remove };