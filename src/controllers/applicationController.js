const { Transform, pipeline } = require("stream");
const { CSV_HEADERS, formatApplicationRow } = require("../utils/csvHelper");
const {
  addApplication,
  getApplication,
  editApplication,
  archiveApplication,
  changeApplicationStatus,
  getApplicationHistory,
  listApplications,
  addInterview,
  listInterviews,
  editInterview,
  removeInterview,
  attachResumeToApplication,
  detachResumeFromApplication,
  getApplicationsExportCursor,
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

const createInterview = async (req, res, next) => {
  try {
    const interview = await addInterview(req.params.id, req.user.sub, req.body);
    return res.status(201).json({
      success: true,
      data: { interview },
      error: {},
      message: "Interview Scheduled Successfully",
    });
  } catch (error) {
    next(error);
  }
};

const getInterviews = async (req, res, next) => {
  try {
    const interviews = await listInterviews(req.params.id, req.user.sub);
    return res.status(200).json({
      success: true,
      data: { interviews },
      error: {},
      message: "Interviews Fetched Successfully",
    });
  } catch (error) {
    next(error);
  }
};

const updateInterview = async (req, res, next) => {
  try {
    const interview = await editInterview(
      req.params.id,
      req.params.interviewId,
      req.user.sub,
      req.body
    );
    return res.status(200).json({
      success: true,
      data: { interview },
      error: {},
      message: "Interview Updated Successfully",
    });
  } catch (error) {
    next(error);
  }
};

const deleteInterview = async (req, res, next) => {
  try {
    await removeInterview(req.params.id, req.params.interviewId, req.user.sub);
    return res.status(204).send();
  } catch (error) {
    next(error);
  }
};

const attachResume = async (req, res, next) => {
  try {
    const application = await attachResumeToApplication(
      req.params.id,
      req.user.sub,
      req.body.resumeId
    );
    return res.status(200).json({
      success: true,
      data: { application },
      error: {},
      message: "Resume Attached Successfully",
    });
  } catch (error) {
    next(error);
  }
};

const detachResume = async (req, res, next) => {
  try {
    await detachResumeFromApplication(req.params.id, req.user.sub);
    return res.status(204).send();
  } catch (error) {
    next(error);
  }
};

const exportCsv = (req, res, next) => {
  try {
    const cursor = getApplicationsExportCursor(req.user.sub, req.query);
    const today = new Date().toISOString().split("T")[0];

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="applications-${today}.csv"`
    );
    res.write(CSV_HEADERS.join(",") + "\n");

    const toCsvStream = new Transform({
      objectMode: true,
      transform(app, _enc, callback) {
        callback(null, formatApplicationRow(app));
      },
    });

    res.on("close", () => {
      cursor.close();
    });

    pipeline(cursor, toCsvStream, res, (err) => {
      if (err && !res.headersSent) {
        next(err);
      } else if (err) {
        console.error("CSV stream error:", err);
      }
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
  list,
  createInterview,
  getInterviews,
  updateInterview,
  deleteInterview,
  attachResume,
  detachResume,
  exportCsv,
};