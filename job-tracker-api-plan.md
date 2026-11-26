# Job Application Tracker + Resume Builder: Back-End API Plan

- **Stack:** Node.js, Express, MongoDB, Mongoose
- **Status:** draft for review with senior (2026-11-26)
- **Purpose:** a reference build the faculty completes in about one month (2-3 hours a day). Back-end students build the same API over 6 months, and front-end students build the UI against the same API contract.
- **Base URL:** `/api` (example: `POST /api/auth/login`)

Endpoints marked with ✦ are small extras. They add about 3 hours in total and can be dropped if time is short.

---

## 1. Scope

### In scope (14 features)
1. Auth (register, login, JWT, profile, change password)
2. Auth hardening (refresh tokens, logout, login rate limiter)
3. Applications with job URL validation
4. Status pipeline with automatic history (using events)
5. Search, filter, sort, pagination, archive
6. Interviews
7. Reminders with due and overdue endpoints
8. Reminder scheduler (timers and EventEmitter) with notifications
9. Analytics (3 aggregation endpoints)
10. Resume builder
11. Resume versions and attach to application
12. CSV export (streams)
13. Attachments (file upload)
14. Platform basics (validation, error handling, logging, health, seed, Swagger docs, tests)

### Out of scope (v2 backlog for faculty only)
Match score, share links, PDF export, CSV import, `child_process` task (for example a database backup script), email sending with Nodemailer, social login, deployment and Docker.

---

## 2. Time estimate

| Module | Feature | Hours |
|---|---|---|
| M0 | Platform basics | 10 |
| M1 | Auth | 5 |
| M2 | Auth hardening | 5 |
| M3 | Applications and URL validation | 4 |
| M4 | Status pipeline and history | 4 |
| M5 | Search, filter, sort, pagination, archive | 3 |
| M6 | Interviews | 2 |
| M7 | Reminders | 2 |
| M8 | Scheduler and notifications | 3 |
| M9 | Analytics | 5 |
| M10 | Resume builder | 4 |
| M11 | Resume versions and attach | 3 |
| M12 | CSV export | 2 |
| M13 | Attachments | 3 |
| | **Total** | **55** |
| | ✦ extras (all of them) | about 3 |

At 2.5 hours a day, 55 hours is about 22 days. Plan for 25 to 26 working days including a 15% buffer.

---

## 3. Conventions (apply to every endpoint)

### Success response
```json
{ "success": true, "data": { }, "meta": { } }
```
`meta` is used only on list responses.

### Error response
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human readable message",
    "details": [{ "field": "email", "message": "Invalid email" }]
  }
}
```

### Rules
- **Authentication:** header `Authorization: Bearer <accessToken>`. All endpoints need it unless marked Public.
- **Ownership:** every query includes the logged-in user's id. Another user's record returns 404 (never 403), so ids cannot be probed.
- **IDs:** MongoDB ObjectIds. A malformed id returns 400 `INVALID_ID`.
- **Dates:** ISO 8601 strings in UTC (example `2026-11-26T09:30:00.000Z`).
- **Pagination:** `?page=1&limit=20` (default 20, maximum 100). List responses include `meta: { page, limit, total, totalPages }`.
- **Validation:** Joi schemas in middleware. Unknown fields are stripped. Strings are trimmed.
- **Status codes:** 200 OK, 201 created, 204 no content, 400 bad input, 401 not logged in, 404 not found, 409 conflict, 413 file too large, 415 unsupported file type, 429 too many requests, 500 server error.
- **Async handlers:** every route handler is wrapped so a rejected promise reaches the central error handler.

---

## 4. Project structure

```
job-tracker-api/
  src/
    app.js                  # builds the Express app (no listen)
    server.js               # connects DB, starts server and scheduler, handles shutdown
    config/env.js           # reads and validates environment variables
    config/db.js            # Mongoose connection
    middleware/
      asyncHandler.js
      requestLogger.js
      validate.js
      protect.js            # JWT check
      rateLimiter.js        # written from scratch
      upload.js             # multer setup
      notFound.js
      errorHandler.js
    models/                 # User, RefreshToken, Application, Reminder, Notification, Resume, Attachment
    routes/                 # one router per module
    controllers/
    services/               # business logic (status rules, analytics, resumes, scheduler)
    events/                 # appEvents.js (EventEmitter) and listeners
    utils/                  # url helper, csv helper, appError.js
    docs/openapi.yaml       # API contract and Swagger source
  seed/                     # seed data and seed script
  tests/
  uploads/                  # git-ignored, outside any public folder
  logs/                     # git-ignored
  .env.example
```

### Packages
- **Runtime:** `express`, `mongoose`, `dotenv`, `cors`, `bcryptjs`, `jsonwebtoken`, `joi`, `multer`, `swagger-ui-express`, `yamljs`
- **Dev:** `nodemon`, `jest`, `supertest`, `mongodb-memory-server`
- **Optional:** `nodemailer` (v2), `node-cron` (alternative to `setInterval`)

### Environment variables
`PORT`, `MONGO_URI`, `JWT_ACCESS_SECRET`, `ACCESS_TOKEN_TTL` (15m), `REFRESH_TOKEN_TTL_DAYS` (7), `UPLOAD_DIR`, `MAX_UPLOAD_MB` (5), `SCHEDULER_ENABLED`, `SCHEDULER_INTERVAL_MS` (60000), `CORS_ORIGIN`, `NODE_ENV`.
The app refuses to start if a required variable is missing.

---

## 5. Data models (Mongoose)

### User
`name`, `email` (unique, lowercase), `passwordHash` (`select: false`), `role` (default `user`), timestamps.
Index: unique on `email`.

### RefreshToken
`userId`, `tokenHash` (SHA-256 of the token), `expiresAt`, `revokedAt`, `userAgent`, `createdAt`.
Indexes: `tokenHash`, `userId`, and a TTL index on `expiresAt`.

### Application
- `userId`, `company`, `role`, `jobUrl`, `jobUrlNormalized`, `location`
- `workMode` (onsite, remote, hybrid), `salaryMin`, `salaryMax`, `currency`
- `source` (linkedin, referral, company_site, job_board, other), `priority` (low, medium, high)
- `status` (applied, screening, interview, offer, accepted, rejected, withdrawn), `appliedOn`
- `notes`, `tags[]`, `jobDescription`, `resumeId` (ref to Resume, nullable), `archivedAt`
- `statusHistory[]`: `{ from, to, at, note }`
- `interviews[]` (subdocument, see below)
- timestamps

**Interview subdocument:** `round` (auto number), `type` (phone, technical, hr, onsite, other), `scheduledAt`, `durationMin`, `mode` (online, offline), `locationOrLink`, `interviewer`, `notes`, `result` (pending, passed, failed).

Indexes:
- `{ userId, status, archivedAt }`
- `{ userId, appliedOn }`
- unique `{ userId, jobUrlNormalized }` as a partial index (only where `jobUrlNormalized` exists)

### Reminder
`userId`, `applicationId`, `interviewId` (optional), `title`, `type` (follow_up, interview, deadline, custom), `note`, `dueAt`, `doneAt`, `notifiedAt`, `createdBy` (user or system), timestamps.
Indexes: `{ userId, dueAt }` and `{ notifiedAt, doneAt, dueAt }` (for the scheduler).

### Notification
`userId`, `reminderId`, `message`, `readAt`, `createdAt`.
Index: `{ userId, readAt, createdAt }`.

### Resume
- `userId`, `title`, `template` (classic, modern, compact), `isDefault`
- `familyId` (groups all versions of one resume), `version` (number), `lockedAt`
- `sections`:
  - `profile`: `fullName`, `headline`, `email`, `phone`, `location`, `links[{label, url}]`, `summary`
  - `education[]`: `institution`, `degree`, `field`, `startYear`, `endYear`, `grade`
  - `experience[]`: `company`, `role`, `location`, `startDate`, `endDate`, `current`, `bullets[]`
  - `projects[]`: `name`, `link`, `techStack[]`, `bullets[]`
  - `skills[]`: `category`, `items[]`
  - `certifications[]`: `name`, `issuer`, `year`, `link`
- timestamps

Indexes: unique `{ userId, familyId, version }`, and a partial unique `{ userId }` where `isDefault` is true (one default per user).

### Attachment
`userId`, `applicationId`, `kind` (cover_letter, offer_letter, other), `originalName`, `storedName`, `mimeType`, `sizeBytes`, `createdAt`.
The file path is built from `UPLOAD_DIR`, the user id, and `storedName`, so it is never stored as user input.

---

## 6. Modules and endpoints

### M0. Platform basics (10 hours: 3 on day 1, 7 spread over the last week)

| Method | Path | Auth | Purpose | Success |
|---|---|---|---|---|
| GET | `/health` | Public | Server and database status | 200 `{ status, uptimeSec, memoryMb, platform, nodeVersion, dbState }` |
| GET | `/docs` | Public | Swagger UI served from `openapi.yaml` | 200 |

**Features**
- **Environment check:** `config/env.js` validates variables at start and fails fast.
- **Request logger:** custom middleware logging method, URL, status, and time in ms to the console and to `logs/access.log` using an `fs` write stream.
- **Central error handler:** turns every error (validation, Mongoose, JWT, multer, custom `AppError`) into the standard error response. Stack traces are hidden when `NODE_ENV=production`.
- **404 handler** for unknown routes.
- **Validation middleware:** `validate(schema, 'body' | 'query' | 'params')`.
- **Seed script** (`npm run seed`): creates a demo user, 15 applications across all statuses, 2 resumes, and a few reminders, reading JSON files with `fs` and `path`.
- **Graceful shutdown:** on `SIGINT` and `SIGTERM`, stop the scheduler, close the HTTP server, then close the database connection.
- **Swagger:** the OpenAPI file is the source of truth for the front-end team.

**Node concepts:** `os` (health), `fs` and `path` (logger, seed), `util`, process signals.

---

### M1. Auth (5 hours)

| Method | Path | Auth | Body | Success | Errors |
|---|---|---|---|---|---|
| POST | `/auth/register` | Public | `name`, `email`, `password` | 201 `{ user, accessToken }` | 400 validation, 409 `EMAIL_TAKEN` |
| POST | `/auth/login` | Public | `email`, `password` | 200 `{ user, accessToken }` | 401 `INVALID_CREDENTIALS` |
| GET | `/auth/me` | JWT | none | 200 `{ user }` | 401 |
| PATCH | `/auth/me` | JWT | `name` | 200 `{ user }` | 400 |
| POST | `/auth/change-password` | JWT | `currentPassword`, `newPassword` | 204 | 400, 401 |

**Rules**
- Email is trimmed and lowercased. Password is at least 8 characters with a letter and a number.
- Passwords are hashed with bcrypt (cost 10 to 12) and `passwordHash` is never returned.
- Wrong email and wrong password give the same message, so accounts cannot be discovered.
- The JWT payload holds only `sub` (user id) and `role`.
- The `protect` middleware reads the Bearer token, verifies it, loads the user, and sets `req.user`. Missing, invalid, and expired tokens return 401 with different codes (`UNAUTHORIZED`, `TOKEN_EXPIRED`).
- Changing the password requires the current password and the new one must differ.

**Tests:** register, duplicate email, login success and failure, protected route with no token, bad token, and expired token.

---

### M2. Auth hardening (5 hours)

| Method | Path | Auth | Body | Success | Errors |
|---|---|---|---|---|---|
| POST | `/auth/refresh` | Public | `refreshToken` | 200 `{ accessToken, refreshToken }` | 401 |
| POST | `/auth/logout` | Public | `refreshToken` | 204 | none (always 204) |
| ✦ POST | `/auth/logout-all` | JWT | none | 204 | 401 |

**Changes to M1:** register and login now also return a `refreshToken`, and the access token lives for 15 minutes.

**Rules**
- The refresh token is a random 64-byte hex string from `crypto.randomBytes`. Only its SHA-256 hash is stored, and the token lives 7 days.
- **Rotation:** each refresh revokes the old token and issues a new one.
- **Reuse detection:** presenting an already revoked token revokes all of that user's tokens (the token may have been stolen).
- Changing the password revokes all refresh tokens.
- **Login rate limiter** (custom, no library): an in-memory `Map` keyed by IP plus email. It allows 5 failed attempts in 15 minutes, then returns 429 `RATE_LIMITED` with a `Retry-After` header. A timer removes old entries and does not block process exit (`unref`). A looser limit applies to register.

**Tests:** refresh success, rotation (old token fails), reuse detection, logout, rate limiter blocks the 6th attempt and recovers after the window.

---

### M3. Applications and URL validation (4 hours)

| Method | Path | Auth | Purpose | Success | Errors |
|---|---|---|---|---|---|
| POST | `/applications` | JWT | Create an application | 201 `{ application }` | 400, 409 `DUPLICATE_APPLICATION` |
| GET | `/applications/:id` | JWT | Full detail with history, interviews, attached resume summary | 200 | 404 |
| PATCH | `/applications/:id` | JWT | Edit fields (not status, not resume) | 200 | 400, 404, 409 `APPLICATION_ARCHIVED` |
| DELETE | `/applications/:id` | JWT | Archive (sets `archivedAt`) | 204 | 404 |
| ✦ DELETE | `/applications/:id?permanent=true` | JWT | Permanent delete, only if already archived. Also removes its reminders, attachments, and files | 204 | 409 if not archived |
| ✦ POST | `/applications/:id/restore` | JWT | Un-archive | 200 | 404 |

(The list endpoint is in M5.)

**Fields on create:** `company` (required, 1 to 100), `role` (required, 1 to 100), `jobUrl`, `location`, `workMode`, `salaryMin`, `salaryMax`, `currency`, `source`, `priority`, `appliedOn` (default today), `notes` (max 2000), `tags` (max 10), `jobDescription` (max 10000).

**Rules**
- **URL check:** `jobUrl` must parse with the `URL` class, use `http` or `https`, have a host with a dot, and be at most 2048 characters.
- **Normalised URL:** lowercase host, no hash, no `utm_*` parameters, no trailing slash. It is stored in `jobUrlNormalized` and used for duplicate detection per user.
- `salaryMin` must not exceed `salaryMax`. `appliedOn` cannot be more than one day in the future.
- Tags are trimmed, lowercased, and unique.
- A new application starts as `applied` with a first history entry `{ from: null, to: 'applied', at: appliedOn }`, and emits `statusChanged`.
- Archived applications cannot be edited.

**Tests:** URL cases (valid, no protocol, `javascript:`, too long), duplicate by normalised URL, salary order, ownership (404 for another user's record), archive and restore.

---

### M4. Status pipeline and history (4 hours)

| Method | Path | Auth | Purpose | Success | Errors |
|---|---|---|---|---|---|
| PATCH | `/applications/:id/status` | JWT | Move to a new status. Body: `status`, `note`, optional `at` | 200 `{ application }` | 400 `INVALID_TRANSITION` or `SAME_STATUS`, 409 `STATUS_CONFLICT` |
| GET | `/applications/:id/history` | JWT | Timeline with days spent in each stage | 200 `{ history[] }` | 404 |
| ✦ GET | `/meta/statuses` | JWT | Status list and allowed transitions (the Kanban front-end reads this) | 200 | none |

**Transition map**

| From | Allowed next |
|---|---|
| applied | screening, interview, rejected, withdrawn |
| screening | interview, rejected, withdrawn |
| interview | offer, rejected, withdrawn |
| offer | accepted, rejected, withdrawn |
| accepted, rejected, withdrawn | none (final) |

**Rules**
- An invalid move returns 400 `INVALID_TRANSITION` with `{ from, to, allowed: [...] }`.
- The status and the new history entry are saved in one atomic update (`findOneAndUpdate` with the current status in the filter). If another request changed the status first, nothing matches and the API returns 409 `STATUS_CONFLICT`.
- `at` can backdate a change but cannot be in the future or before the previous history entry.
- After saving, the app emits `statusChanged` (see section 7). Listeners create or close reminders. A failing listener is logged and never fails the request.
- Archived applications cannot change status.

**Tests:** every valid move, representative invalid moves, final states, same status, backdating rules, two simultaneous updates (one wins, one gets 409).

---

### M5. Search, filter, sort, pagination, archive (3 hours)

| Method | Path | Auth | Purpose | Success |
|---|---|---|---|---|
| GET | `/applications` | JWT | Filtered list | 200 `{ data[], meta }` |
| ✦ GET | `/applications/board` | JWT | Applications grouped by status for the Kanban board | 200 `{ columns: { applied: { total, items[] }, ... } }` |

**Query parameters for the list**

| Parameter | Meaning |
|---|---|
| `status` | one or more statuses, comma separated |
| `q` | partial, case-insensitive match on company and role (input is regex-escaped) |
| `tag`, `source`, `priority` | exact filters |
| `from`, `to` | range on `appliedOn` |
| `hasResume` | `true` or `false` |
| `archived` | `false` (default), `true`, or `all` |
| `sort` | `appliedOn`, `-appliedOn`, `company`, `-company`, `-updatedAt` (default `-appliedOn`) |
| `page`, `limit` | pagination |

**Rules**
- The list returns a light shape (no `statusHistory` and no `jobDescription`) using `.lean()` and field selection.
- `find` and `countDocuments` run together with `Promise.all`.
- Unknown sort values return 400, not a silent default.
- `/applications/board` and `/applications/export.csv` must be registered before `/applications/:id`, or Express treats the words as ids.
- The board returns at most 50 items per column and a `total` per column.

**Tests:** each filter, combined filters, sorting, pagination edges (page beyond the end), archived handling, regex characters in `q`.

---

### M6. Interviews (2 hours)

Interviews live inside the application document.

| Method | Path | Auth | Purpose | Success | Errors |
|---|---|---|---|---|---|
| POST | `/applications/:id/interviews` | JWT | Add a round | 201 | 400, 409 `APPLICATION_ARCHIVED` |
| GET | `/applications/:id/interviews` | JWT | List rounds | 200 | 404 |
| PATCH | `/applications/:id/interviews/:interviewId` | JWT | Edit, or set result and notes | 200 | 400, 404 |
| DELETE | `/applications/:id/interviews/:interviewId` | JWT | Remove | 204 | 404 |
| ✦ GET | `/interviews/upcoming?days=14` | JWT | Upcoming interviews across all applications (calendar data) | 200 | 400 |

**Rules**
- `round` is assigned automatically (highest existing plus one).
- `result` can be set only when `scheduledAt` is in the past.
- Creating an interview emits `interviewScheduled`, and a listener creates a reminder one hour before. Deleting the interview deletes that reminder.
- The upcoming endpoint uses an aggregation with `$unwind`, filtered by date and sorted by time.

**Tests:** round numbering, result before the date is rejected, reminder is created and removed, upcoming ordering.

---

### M7. Reminders (2 hours)

| Method | Path | Auth | Purpose | Success | Errors |
|---|---|---|---|---|---|
| POST | `/applications/:id/reminders` | JWT | Create. Body: `title`, `dueAt`, `type`, `note` | 201 | 400, 409 `APPLICATION_ARCHIVED` |
| GET | `/reminders` | JWT | List by filter (see below) | 200 `{ data[], meta }` | 400 |
| ✦ GET | `/reminders/summary` | JWT | `{ overdue, dueToday, upcoming7d }` counts | 200 | none |
| PATCH | `/reminders/:id` | JWT | Edit title, note, or `dueAt` (resets `notifiedAt`) | 200 | 400, 404 |
| PATCH | `/reminders/:id/done` | JWT | Mark done | 200 | 404 |
| ✦ PATCH | `/reminders/:id/reopen` | JWT | Undo done | 200 | 404 |
| DELETE | `/reminders/:id` | JWT | Remove | 204 | 404 |

**Filters on `GET /reminders`:** `filter` is `due`, `overdue`, `upcoming`, `done`, or `all` (default `all`). Optional `applicationId`, `page`, `limit`.

**Definitions**
- **Overdue:** not done, and `dueAt` is before now.
- **Due:** not done, and `dueAt` falls inside today. The client sends `from` and `to` (start and end of its own local day in UTC), and the server falls back to the UTC day. This handles time zones.
- **Upcoming:** not done, and `dueAt` falls in the next 7 days.

**Rules**
- A new reminder's `dueAt` cannot be in the past (a one-minute allowance).
- Title is 1 to 120 characters. An application can have at most 50 open reminders.

**Tests:** each filter at boundary times (just before and after midnight), time-zone parameters, done and reopen, limit of open reminders.

---

### M8. Scheduler and notifications (3 hours)

| Method | Path | Auth | Purpose | Success |
|---|---|---|---|---|
| GET | `/notifications` | JWT | List (`?unread=true`, `page`, `limit`) | 200 `{ data[], meta }` |
| ✦ GET | `/notifications/unread-count` | JWT | Badge count | 200 `{ count }` |
| PATCH | `/notifications/:id/read` | JWT | Mark one read | 200 |
| ✦ PATCH | `/notifications/read-all` | JWT | Mark all read | 204 |
| ✦ POST | `/dev/scheduler/run` | JWT | Run the scheduler once (only when `NODE_ENV` is not production), for demos and tests | 200 `{ processed }` |

**Scheduler design (`services/reminderScheduler.js`)**
- `start()` runs `setInterval` every `SCHEDULER_INTERVAL_MS` (60 seconds). `stop()` clears it.
- `runOnce()` finds reminders with `dueAt <= now`, `doneAt` empty, and `notifiedAt` empty (up to 200 per run).
- For each reminder it claims the row atomically with `updateOne({ _id, notifiedAt: null }, { notifiedAt: now })`. Only if the claim succeeds does it emit `reminderDue`.
- A listener on `reminderDue` creates a Notification and logs it.
- An `isRunning` flag stops two runs from overlapping.
- It runs once at start-up to catch up on reminders missed while the server was off.
- It is switched off in tests (`SCHEDULER_ENABLED=false`).
- `node-cron` does the same job with cron expressions. Teach `setInterval` first because it matches the syllabus.

**Tests:** `runOnce` sends each reminder only once, ignores done reminders, handles two parallel runs, and catches up after downtime.

---

### M9. Analytics (5 hours)

All pipelines start with `$match` on the user. Pipelines do not auto-cast ids, so cast `userId` with `new mongoose.Types.ObjectId()`.

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/analytics/funnel` | JWT | How many applications ever reached each stage |
| GET | `/analytics/timeline` | JWT | Activity per week or month |
| GET | `/analytics/summary` | JWT | Headline numbers |

**`GET /analytics/funnel?from&to&source`**
- Response: `{ total, stages: [{ status, reached, percentOfApplied }], outcomes: { rejected, withdrawn } }`.
- Pipeline: `$match`, `$unwind` on `statusHistory`, `$group` by `statusHistory.to`. The result is merged with the full stage list so missing stages show 0.
- Stages shown in order: applied, screening, interview, offer, accepted.
- Percentages are relative to applied, which avoids values over 100% when screening is skipped.

**`GET /analytics/timeline?groupBy=week&from&to`**
- `groupBy` is `week` or `month` (default `week`).
- Response: `[{ period, applied, interviews, offers, rejections }]`.
- Uses `$dateTrunc` (MongoDB 5.0 or newer). Applications are grouped by `appliedOn`. Status changes are grouped by the date of each history entry.
- Periods without data return zeros so the chart has no gaps.

**`GET /analytics/summary`**
- Response: `totalApplications`, `active`, `byStatus`, `responseRate`, `offerRate`, `avgDaysToFirstResponse`, and `bySource: [{ source, total, responses, offers }]`.
- **Response** means the application moved past `applied` to something other than `withdrawn`. Rates exclude withdrawn applications.
- `avgDaysToFirstResponse` is the average time between `applied` and the first later status.

**Rules**
- No data returns zeros, not errors.
- `from` and `to` are validated, and `to` cannot be before `from`.
- Indexes on `userId`, `status`, and `appliedOn` support the pipelines. Use `explain()` once to confirm.

**Tests:** run against a small fixed data set with known answers for each endpoint, an empty account, and date filters.

---

### M10. Resume builder (4 hours)

| Method | Path | Auth | Purpose | Success | Errors |
|---|---|---|---|---|---|
| POST | `/resumes` | JWT | Create an empty resume. Body: `title`, `template` | 201 | 400 |
| GET | `/resumes` | JWT | List (id, title, template, version, `isDefault`, `lockedAt`, `updatedAt`) | 200 | none |
| GET | `/resumes/:id` | JWT | Full resume JSON (the front-end renders it and prints to PDF) | 200 | 404 |
| PATCH | `/resumes/:id` | JWT | Change `title`, `template`, or `isDefault` | 200 | 400, 404 |
| PUT | `/resumes/:id/sections/:section` | JWT | Replace one section | 200 | 400, 404, 409 `RESUME_LOCKED` |
| DELETE | `/resumes/:id` | JWT | Delete | 204 | 409 `RESUME_IN_USE` |

`:section` is one of `profile`, `education`, `experience`, `projects`, `skills`, `certifications`.

**Section validation (Joi per section)**
- **profile:** `fullName` required, valid `email`, links must be http or https URLs.
- **education:** `institution` and `degree` required, `startYear` not after `endYear`.
- **experience:** `company` and `role` required, `startDate` not after `endDate`, no `endDate` when `current` is true, at most 8 bullets of 300 characters each.
- **projects, skills, certifications:** names required, URL fields validated, at most 30 skill items per category.
- At most 20 entries in any list section.

**Rules**
- The first resume a user creates becomes the default. Only one default can exist (partial unique index, and the old default is cleared first).
- Editable sections of a locked resume return 409 with "create a new version" (see M11). Changing `isDefault` and `title` is still allowed.
- Deleting a resume used by any application is blocked. Deleting the default promotes the most recently updated resume.
- A new resume gets a new `familyId` and `version` 1.

**Tests:** section validation cases, date ordering, default switching, delete rules, ownership.

---

### M11. Resume versions and attach (3 hours)

| Method | Path | Auth | Purpose | Success | Errors |
|---|---|---|---|---|---|
| POST | `/resumes/:id/versions` | JWT | Clone as a new version (optional `title`) | 201 | 404 |
| GET | `/resumes/:id/versions` | JWT | All versions of the same family | 200 `[{ id, version, title, lockedAt, attachedCount, createdAt }]` | 404 |
| PUT | `/applications/:id/resume` | JWT | Attach a version. Body: `resumeId` | 200 | 404, 409 `APPLICATION_ARCHIVED` |
| DELETE | `/applications/:id/resume` | JWT | Detach | 204 | 404 |
| GET | `/applications/:id/resume` | JWT | Full attached resume | 200 | 404 |

**Rules**
- Cloning deep-copies all sections, keeps the same `familyId`, uses the next version number, and the clone is not locked.
- **Locking:** when a version is attached, its `lockedAt` is set. A locked version cannot be edited, because the resume sent to a company must not change later.
- **Unlocking:** when a version is detached or replaced and no other application uses it, `lockedAt` is cleared again.
- An application has at most one attached resume. Attaching again replaces it.

**Tests:** clone is independent of the source, version numbers increase, lock on attach, edit blocked, unlock on detach, replace logic.

---

### M12. CSV export (2 hours)

| Method | Path | Auth | Purpose | Success |
|---|---|---|---|---|
| GET | `/applications/export.csv` | JWT | Download applications as CSV. Accepts the same filters as the list endpoint (without pagination) | 200 `text/csv` |

**Columns:** company, role, status, appliedOn, location, workMode, source, priority, salaryMin, salaryMax, currency, jobUrl, tags (joined with `;`), lastStatusChange, resumeTitle, notes.

**Rules**
- File name: `applications-YYYY-MM-DD.csv` (header `Content-Disposition: attachment`).
- **Streaming:** use a Mongoose cursor (`.cursor()`), a `Transform` stream that formats each row, and `stream.pipeline` to `res`. No large array is built in memory.
- Escape quotes, commas, and line breaks.
- **CSV injection guard:** cells starting with `=`, `+`, `-`, or `@` get a leading apostrophe.
- If the client disconnects (`res.on('close')`), the cursor is closed.

**Tests:** header row, escaping, injection guard, filters applied, an empty result still returns a header.

---

### M13. Attachments (3 hours)

| Method | Path | Auth | Purpose | Success | Errors |
|---|---|---|---|---|---|
| POST | `/applications/:id/attachments` | JWT | Upload (multipart, field `file`, field `kind`) | 201 | 400, 404, 413, 415 |
| GET | `/applications/:id/attachments` | JWT | List | 200 | 404 |
| GET | `/attachments/:id/download` | JWT | Stream the file | 200 | 404 |
| DELETE | `/attachments/:id` | JWT | Delete the record and the file | 204 | 404 |

**Where uploads are handled:** the `multer` middleware in `middleware/upload.js` runs before the controller and saves files to disk in `UPLOAD_DIR/<userId>/`.

**Rules**
- Allowed types: PDF, DOCX, PNG, JPG. Maximum 5 MB, one file per request, and at most 10 per application.
- **Stored name:** `crypto.randomBytes(16).toString('hex')` plus an extension taken from the checked MIME type. The user's file name is never used on disk and is kept only as `originalName`.
- Multer errors map to 413 `FILE_TOO_LARGE` and 415 `UNSUPPORTED_TYPE`.
- **Download:** check login and ownership, then `fs.createReadStream` with `Content-Disposition` using a sanitised original name. Never serve the upload folder with `express.static`.
- If the database save fails after the file is written, the file is removed.
- Delete removes the record first, then the file (`fs.unlink`, ignoring a missing file).
- Permanent delete of an application (M3) removes its files.
- Local disk is fine for this project. On many hosts the disk is reset, so a real deployment would use cloud storage.

**Tests:** valid upload, wrong type, too large, another user's download returns 404, delete removes the file, limit of 10.

---

## 7. Events (EventEmitter)

One shared emitter in `events/appEvents.js`. Listeners are registered once at start-up in `events/index.js`. Every listener wraps its work in try and catch and logs errors.

| Event | Emitted by | Listener actions |
|---|---|---|
| `statusChanged` | M3 (create), M4 | If `to` is `applied`: create a follow-up reminder 7 days later (`createdBy: system`). If `to` is `offer`: create a "Respond to offer" reminder 3 days later. If `to` is `accepted`, `rejected`, or `withdrawn`: mark the application's open reminders as done. |
| `interviewScheduled` | M6 | Create a reminder one hour before the interview. |
| `interviewRemoved` | M6 | Delete the linked reminder. |
| `reminderDue` | M8 scheduler | Create a Notification and log it. |

---

## 8. Error codes

| Code | HTTP | Meaning |
|---|---|---|
| `VALIDATION_ERROR` | 400 | Body, query, or params failed validation |
| `INVALID_ID` | 400 | Malformed ObjectId |
| `INVALID_TRANSITION` | 400 | Status move not allowed (includes `allowed`) |
| `SAME_STATUS` | 400 | New status equals the current one |
| `UNAUTHORIZED` | 401 | Missing or invalid token |
| `TOKEN_EXPIRED` | 401 | Access token expired (client should refresh) |
| `INVALID_CREDENTIALS` | 401 | Wrong email or password |
| `NOT_FOUND` | 404 | Missing, or owned by someone else |
| `EMAIL_TAKEN` | 409 | Email already registered |
| `DUPLICATE_APPLICATION` | 409 | Same job URL already tracked (includes existing id) |
| `STATUS_CONFLICT` | 409 | Status changed by another request |
| `APPLICATION_ARCHIVED` | 409 | Action not allowed on an archived application |
| `RESUME_LOCKED` | 409 | Resume version is attached and cannot be edited |
| `RESUME_IN_USE` | 409 | Resume is attached and cannot be deleted |
| `FILE_TOO_LARGE` | 413 | Upload over 5 MB |
| `UNSUPPORTED_TYPE` | 415 | File type not allowed |
| `RATE_LIMITED` | 429 | Too many attempts (includes `Retry-After`) |
| `INTERNAL_ERROR` | 500 | Unexpected error |

---

## 9. Day-by-day plan (about 2.5 hours a day)

| Day | Work | Hours |
|---|---|---|
| 1 | Setup, folder structure, env check, DB connection, error handler, request logger, health endpoint | 3 |
| 2-3 | M1 Auth: register, login, bcrypt, JWT, `protect`, profile, change password | 5 |
| 4-5 | M2 Hardening: refresh tokens, rotation, logout, custom rate limiter | 5 |
| 6-7 | M3 Applications with URL validation, archive | 4 |
| 8-9 | M4 Status pipeline, history, events and listeners | 4 |
| 10 | M5 Search, filter, sort, pagination | 3 |
| 11 | M6 Interviews | 2 |
| 12 | M7 Reminders with due and overdue | 2 |
| 13 | M8 Scheduler and notifications | 3 |
| 14-15 | M9 Analytics (3 pipelines) | 5 |
| 16-17 | M10 Resume builder | 4 |
| 18 | M11 Resume versions and attach | 3 |
| 19 | M12 CSV export | 2 |
| 20 | M13 Attachments | 3 |
| 21-24 | Validation review on all routes, seed script, Swagger file, remaining tests | 7 |
| 25 | Buffer, full Postman run-through, README, ✦ extras if time remains | 2-3 |

**Tight spots:** days 8-9 (events and atomic updates) and days 14-15 (aggregation) are the hardest. Do not cut time there.
**If behind:** drop the ✦ extras first, then refresh-token rotation (keep only the rate limiter), then CSV export.

---

## 10. Testing plan

Tools: Jest, Supertest, and `mongodb-memory-server` (a throwaway in-memory database for each run). Write the auth and status tests on the day the feature is built, not at the end.

| Area | Minimum tests |
|---|---|
| Auth | register, duplicate, login pass and fail, no token, expired token (6) |
| Hardening | refresh, rotation, reuse detection, rate limiter (4) |
| URL validation | valid, no protocol, bad protocol, too long, duplicate by normalised URL (5) |
| Status rules | each valid move, three invalid moves, final states, concurrent update (8) |
| Reminders | due, overdue, upcoming boundaries, done and reopen (5) |
| Scheduler | notifies once, skips done reminders, parallel runs (3) |
| Analytics | funnel, timeline, summary on a fixed data set, empty account (5) |
| Resumes | section validation, default switching, clone, lock and unlock, delete rules (6) |
| CSV | header, escaping, injection guard, filters (4) |
| Uploads | valid file, wrong type, too large, other user's file (4) |

About 50 tests in total. Pure functions (status transitions, URL normaliser, CSV escaper) get fast unit tests without a database.

---

## 11. Syllabus coverage

| Syllabus topic | Where it appears |
|---|---|
| `fs` | request log file, seed script, CSV helper, attachments (delete, read stream) |
| `path` | seed files, upload folders, log file |
| `os` | health endpoint |
| `url` | job URL validation and normalising (M3) |
| `util` | `promisify`, `inspect` in the logger |
| `events` | status events, reminder events (M4, M6, M8) |
| Timers | scheduler (M8), rate limiter cleanup (M2) |
| Streams | CSV export (M12), file download (M13), log stream |
| `crypto` | refresh tokens (M2), upload file names (M13) |
| `child_process` | not used (taught in practical 5, or add a small backup script in v2) |
| Debugging | `node --inspect` task on the status pipeline and aggregation |
| Express routing, params, handlers | every module |
| Middleware | logger, validate, protect, rate limiter, upload, error handler |
| MongoDB and Mongoose | schemas, validation, subdocuments, indexes, TTL, partial indexes, aggregation, cursors |
| REST API design | whole project |
| NPM and `package.json` | scripts for start, dev, test, seed |

---

## 12. Front-end hand-off and student milestones

**API contract**
- `docs/openapi.yaml` is the single source of truth. Write it first (about 3 hours) from the tables in this plan.
- Front-end students build against mocked responses (for example with MSW) and switch to the real API at integration.
- Share `/meta/statuses` early, because the Kanban board depends on it.

**Suggested 6-month milestones for back-end students**

| Month | Goal |
|---|---|
| 1 | Setup, data models, auth, applications |
| 2 | Status pipeline, events, search and filters |
| 3 | Reminders, scheduler, interviews, resume builder |
| 4 | Resume versions, analytics, integration with the front-end team |
| 5 | CSV export, attachments, tests, Swagger complete |
| 6 | Hardening, documentation, demo, written case study |

---

## 13. Decisions to confirm with senior

- [ ] MongoDB: local install, or Atlas free tier for everyone?
- [ ] Validation library: Joi (assumed) or Zod?
- [ ] Refresh token delivery: JSON body (assumed, simpler for front-end students) or httpOnly cookie?
- [ ] Keep all ✦ extras in the student scope, or only the core?
- [ ] Is local disk acceptable for uploads in this project?
- [ ] Should front-end and back-end teams be paired, and who owns `openapi.yaml`?
- [ ] Minimum test count required for submission?
- [ ] Is `child_process` needed in this project, or only in the lab practicals?

---

## 14. v2 backlog (faculty only, not for students)

1. Resume match score against a job description
2. Public share links for resumes with expiry
3. Server-side resume PDF export
4. CSV import with an error report
5. Email reminders with Nodemailer
6. A `child_process` task (for example a database backup script)
7. Docker setup and deployment
