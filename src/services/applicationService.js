const {
  createApplication,
  findApplicationById,
  updateApplicationById,
  updateStatusAtomically,
} = require("../repository/applicationRespository");
const appEvents = require("../events/appEvents");

const ALLOWED_TRANSITIONS = {
  applied: ["screening", "interview", "rejected", "withdrawn"],
  screening: ["interview", "rejected", "withdrawn"],
  interview: ["offer", "rejected", "withdrawn"],
  offer: ["accepted", "rejected", "withdrawn"],
  accepted: [],
  rejected: [],
  withdrawn: [],
};

const makeError = (message, statusCode, code) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  err.code = code;
  return err;
};

const addApplication = async (userId, data) => {
  try {
    if (
      data.salaryMin !== undefined &&
      data.salaryMax !== undefined &&
      data.salaryMin > data.salaryMax
    ) {
      throw makeError(
        "salaryMin cannot exceed salaryMax",
        400,
        "VALIDATION_ERROR",
      );
    }

    const appliedOn = data.appliedOn || new Date();

    const created = await createApplication({
      ...data,
      userId,
      appliedOn,
      status: "applied",
      statusHistory: [
        {
          from: null,
          to: "applied",
          at: appliedOn,
        },
      ],
    });

    appEvents.emit("statusChanged", {
      application: created,
      from: null,
      to: "applied",
    });

    return created;
  } catch (error) {
    throw error;
  }
};

const getApplication = async (id, userId) => {
  try {
    const application = await findApplicationById(id, userId);
    if (!application) {
      throw makeError("Application not found", 404, "NOT_FOUND");
    }
    return application;
  } catch (error) {
    throw error;
  }
};

const editApplication = async (id, userId, data) => {
  try {
    const existing = await findApplicationById(id, userId);
    if (!existing) {
      throw makeError("Application not found", 404, "NOT_FOUND");
    }
    if (existing.archivedAt) {
      throw makeError(
        "Archived application cannot be edited",
        409,
        "APPLICATION_ARCHIVED",
      );
    }
    return await updateApplicationById(id, userId, data);
  } catch (error) {
    throw error;
  }
};

const archiveApplication = async (id, userId) => {
  try {
    const existing = await findApplicationById(id, userId);
    if (!existing) {
      throw makeError("Application not found", 404, "NOT_FOUND");
    }
    if (!existing.archivedAt) {
      await updateApplicationById(id, userId, { archivedAt: new Date() });
    }
  } catch (error) {
    throw error;
  }
};

const changeApplicationStatus = async (
  id,
  userId,
  { status: nextStatus, note, at },
) => {
  try {
    const existing = await findApplicationById(id, userId);
    if (!existing) {
      throw makeError("Application not found", 404, "NOT_FOUND");
    }
    if (existing.archivedAt) {
      throw makeError(
        "Archived application cannot change status",
        409,
        "APPLICATION_ARCHIVED",
      );
    }
    if (existing.status === nextStatus) {
      throw makeError(
        `Application is already in ${nextStatus}`,
        400,
        "SAME_STATUS",
      );
    }

    const allowed = ALLOWED_TRANSITIONS[existing.status] || [];
    if (!allowed.includes(nextStatus)) {
      const err = makeError(
        `Cannot move from ${existing.status} to ${nextStatus}`,
        400,
        "INVALID_TRANSITION",
      );
      err.details = { from: existing.status, to: nextStatus, allowed };
      throw err;
    }

    const changeDate = at ? new Date(at) : new Date();
    const lastEntry = existing.statusHistory[existing.statusHistory.length - 1];
    if (changeDate > new Date()) {
      throw makeError(
        "Status date cannot be in the future",
        400,
        "VALIDATION_ERROR",
      );
    }
    if (lastEntry && changeDate < new Date(lastEntry.at)) {
      throw makeError(
        "Status date cannot be before previous status change",
        400,
        "VALIDATION_ERROR",
      );
    }

    const historyEntry = {
      from: existing.status,
      to: nextStatus,
      at: changeDate,
      note,
    };

    const updated = await updateStatusAtomically(
      id,
      userId,
      existing.status,
      nextStatus,
      historyEntry,
    );
    if (!updated) {
      throw makeError(
        "Status was changed by another request",
        409,
        "STATUS_CONFLICT",
      );
    }

    appEvents.emit("statusChanged", {
      application: updated,
      from: existing.status,
      to: nextStatus,
    });

    return updated;
  } catch (error) {
    throw error;
  }
};

const getApplicationHistory = async (id, userId) => {
  try {
    const app = await findApplicationById(id, userId);
    if (!app) {
      throw makeError("Application not found", 404, "NOT_FOUND");
    }

    const history = app.statusHistory;
    return history.map((entry, idx) => {
      const start = new Date(entry.at);
      const end =
        idx + 1 < history.length ? new Date(history[idx + 1].at) : new Date();
      const daysInStage = Math.max(
        0,
        Math.round((end - start) / (1000 * 60 * 60 * 24)),
      );
      return {
        from: entry.from,
        to: entry.to,
        at: entry.at,
        note: entry.note,
        daysInStage,
      };
    });
  } catch (error) {
    throw error;
  }
};

module.exports = {
  getApplication,
  addApplication,
  editApplication,
  archiveApplication,
  changeApplicationStatus,
  getApplicationHistory,
};
