const {
  addApplication,
  getApplication,
  editApplication,
  archiveApplication,
  changeApplicationStatus,
  getApplicationHistory,
  listApplications,
} = require("../services/applicationService");

const create = async (req, res, next) => {
  try {
    const application = await addApplication(req.user.sub, req.body);
    return res.status(201).json({
      success: true,
      data: { application },
      error: {},
      message: "Application Created Successfully",
    });
  } catch (error) {
    next(error);
  }
};

const getOne = async (req, res, next) => {
  try {
    const application = await getApplication(req.params.id, req.user.sub);
    return res.status(200).json({
      success: true,
      data: { application },
      error: {},
      message: "Application Fetched Successfully",
    });
  } catch (error) {
    next(error);
  }
};

const update = async (req, res, next) => {
  try {
    const application = await editApplication(req.params.id, req.user.sub, req.body);
    return res.status(200).json({
      success: true,
      data: { application },
      error: {},
      message: "Application Updated Successfully",
    });
  } catch (error) {
    next(error);
  }
};

const archive = async (req, res, next) => {
  try {
    await archiveApplication(req.params.id, req.user.sub);
    return res.status(204).send();
  } catch (error) {
    next(error);
  }
};

const updateStatus = async (req, res, next) => {
  try {
    const application = await changeApplicationStatus(
      req.params.id,
      req.user.sub,
      req.body
    );
    return res.status(200).json({
      success: true,
      data: { application },
      error: {},
      message: "Application Status Updated Successfully",
    });
  } catch (error) {
    next(error);
  }
};

const getHistory = async (req, res, next) => {
  try {
    const history = await getApplicationHistory(req.params.id, req.user.sub);
    return res.status(200).json({
      success: true,
      data: { history },
      error: {},
      message: "Application History Fetched Successfully",
    });
  } catch (error) {
    next(error);
  }
};

const list = async (req, res, next) => {
  try {
    const { applications, meta } = await listApplications(req.user.sub, req.query);
    return res.status(200).json({
      success: true,
      data: applications,
      meta,
      error: {},
      message: "Applications Fetched Successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  create,
  getOne,
  update,
  archive,
  updateStatus,
  getHistory,
  list
};