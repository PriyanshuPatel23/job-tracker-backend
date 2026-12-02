const CSV_HEADERS = [
  "company",
  "role",
  "status",
  "appliedOn",
  "location",
  "workMode",
  "source",
  "priority",
  "salaryMin",
  "salaryMax",
  "currency",
  "jobUrl",
  "tags",
  "lastStatusChange",
  "resumeTitle",
  "notes",
];

const escapeCsvCell = (value) => {
  if (value === null || value === undefined) return "";
  let str = String(value);

  if (/^[=+\-@]/.test(str)) {
    str = `'${str}`;
  }

  if (/[",\r\n]/.test(str)) {
    str = `"${str.replace(/"/g, '""')}"`;
  }

  return str;
};

const formatApplicationRow = (app) => {
  const lastHistory =
    app.statusHistory && app.statusHistory.length
      ? app.statusHistory[app.statusHistory.length - 1].at
      : "";

  const row = [
    app.company,
    app.role,
    app.status,
    app.appliedOn ? new Date(app.appliedOn).toISOString().split("T")[0] : "",
    app.location,
    app.workMode,
    app.source,
    app.priority,
    app.salaryMin,
    app.salaryMax,
    app.currency,
    app.jobUrl,
    Array.isArray(app.tags) ? app.tags.join(";") : "",
    lastHistory ? new Date(lastHistory).toISOString() : "",
    app.resumeId ? app.resumeId.title : "",
    app.notes,
  ];

  return row.map(escapeCsvCell).join(",") + "\n";
};

module.exports = { CSV_HEADERS, escapeCsvCell, formatApplicationRow };
