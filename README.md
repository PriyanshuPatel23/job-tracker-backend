# Job Tracker & Resume Builder — Backend API

A RESTful backend API built with **Node.js, Express 5, MongoDB, and Mongoose** for tracking job applications, managing interview rounds, building and attaching resumes, exporting application data to CSV, and uploading/downloading application attachments.

---

## Tech Stack

- **Runtime & Framework:** Node.js, Express (`^5.3.0`)
- **Database & ODM:** MongoDB, Mongoose (`^9.13.1`)
- **Authentication & Security:** JWT (`jsonwebtoken`), password hashing (`bcryptjs`), CORS (`cors`)
- **Validation:** Joi (`joi`)
- **File Uploads & Streaming:** Multer (`multer`), Node.js `stream` (`Transform`, `pipeline`), `fs`
- **Logging & Docs:** Morgan (`morgan`), Swagger UI (`swagger-ui-express`, `swagger-jsdoc`)

---

## Architecture

The codebase follows a clean **4-layer architecture** designed for clarity and maintainability:

```text
Request ─▶ Routes (v1) ─▶ Middleware (authJwt, validate, upload)
                              │
                              ▼
                         Controllers (req/res, try/catch ─▶ next(error))
                              │
                              ▼
                          Services (business rules, events, JWT/bcrypt)
                              │
                              ▼
                        Repositories (Mongoose queries) ─▶ Models (MongoDB)
```

---

## Getting Started

### 1. Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** running locally or a MongoDB Atlas connection string

### 2. Installation
```bash
npm install
```

### 3. Environment Variables
Copy `.env.example` to `.env` and configure your values:

```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/job-tracker
JWT_ACCESS_SECRET=your_super_secret_key
ACCESS_TOKEN_TTL=15m
BCRYPT_SYNC=10
UPLOAD_DIR=uploads
MAX_UPLOAD_MB=5
```

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3000` | Port the HTTP server listens on |
| `MONGO_URI` | `mongodb://localhost:27017/job-tracker` | MongoDB connection URI |
| `JWT_ACCESS_SECRET` | *(required)* | Secret key used to sign/verify JWTs |
| `ACCESS_TOKEN_TTL` | `15m` | JWT expiration duration (e.g., `15m`, `7d`) |
| `BCRYPT_SYNC` | `10` | Salt rounds for `bcryptjs` password hashing |
| `UPLOAD_DIR` | `uploads` | Local directory for uploaded attachments (git-ignored) |
| `MAX_UPLOAD_MB` | `5` | Maximum upload file size in megabytes |

### 4. Seed Demo Data (Optional)
```bash
npm run seed
```
This clears existing collections and creates 3 demo accounts (`admin@jobtracker.dev` / `Admin123`, `mentor@jobtracker.dev` / `Mentor123`, `student@jobtracker.dev` / `Student123`), 2 sample resumes, and 7 sample applications across all statuses.

### 5. Run the Server
```bash
npm run dev
```
The server starts on `http://localhost:3000` (base API path: `http://localhost:3000/api/v1`).

---

## Interactive API Documentation (Swagger)

Once the server is running:
- **Swagger UI:** [http://localhost:3000/docs](http://localhost:3000/docs)
- **OpenAPI JSON Spec:** [http://localhost:3000/docs.json](http://localhost:3000/docs.json)

Use the **Authorize** button in Swagger UI and enter your JWT (`Bearer <accessToken>` or paste the token directly) to test protected endpoints.

---

## Project Structure

```text
Backend/
├── src/
│   ├── index.js                         # Express app, middleware, Swagger, DB & server startup
│   ├── config/
│   │   ├── dbConfig.js                  # Mongoose connection helper
│   │   ├── envConfig.js                 # Environment variable loader
│   │   └── swagger.js                   # OpenAPI 3.0.3 specification
│   ├── controllers/
│   │   ├── healthCheck.js               # Health check handler
│   │   ├── userController.js            # Auth & profile controllers
│   │   ├── applicationController.js     # Applications, status, interviews, CSV, resume attach
│   │   ├── resumeController.js          # Resume CRUD controllers
│   │   └── attachmentController.js      # File upload, list, download, delete
│   ├── services/
│   │   ├── userService.js               # Registration, login, profile logic
│   │   ├── applicationService.js        # Application, pipeline, filter, interview, attach logic
│   │   ├── resumeService.js             # Resume CRUD & default-resume switching
│   │   └── attachmentService.js         # Upload limits, ownership, disk cleanup
│   ├── repository/
│   │   ├── userRepository.js            # User Mongoose queries
│   │   ├── applicationRespository.js    # Application queries, atomic status update, cursor
│   │   ├── resumeRepository.js          # Resume queries & app detachment
│   │   └── attachmentRepository.js      # Attachment queries
│   ├── models/
│   │   ├── userModel.js                 # User schema
│   │   ├── applicationModel.js          # Application + embedded statusHistory & interviews
│   │   ├── resumeModel.js               # Resume + sections schema
│   │   └── attachmentModel.js           # Attachment metadata schema
│   ├── middleware/
│   │   ├── authJwt.js                   # Bearer JWT verification (sets req.user)
│   │   ├── validate.js                  # Reusable Joi validation middleware
│   │   ├── authValidator.js             # Joi schemas for register, login, updateMe
│   │   ├── applicationValidator.js      # Joi schemas for applications, status, list, interviews
│   │   ├── resumeValidator.js           # Joi schemas for resumes & attach
│   │   ├── upload.js                    # Multer disk storage, MIME filter, size limit
│   │   └── errorHandler.js              # Central error-to-JSON formatter
│   ├── events/
│   │   └── appEvents.js                 # Shared EventEmitter (statusChanged, interviewScheduled, interviewRemoved)
│   ├── routes/
│   │   ├── index.js                     # Mounts /v1
│   │   └── v1/index.js                  # All v1 API routes
│   └── utils/
│       └── csvHelper.js                 # CSV escaping, formula-injection guard & row formatting
├── uploads/                             # Uploaded files per user (git-ignored)
├── .env.example
├── package.json
└── README.md
```

---

## Database Schemas

### 1. `User` (`src/models/userModel.js`)
| Field | Type | Notes |
|---|---|---|
| `name` | `String` | Required |
| `email` | `String` | Required, unique |
| `password` | `String` | Required, stored as `bcryptjs` hash |
| `role` | `String` | Enum `["user", "mentor", "admin"]`, default `"user"` |
| `timestamps` | `Date` | `createdAt`, `updatedAt` |

### 2. `Application` (`src/models/applicationModel.js`)
| Field | Type | Notes |
|---|---|---|
| `userId` | `ObjectId` | Ref `User`, required |
| `company`, `role` | `String` | Required, trimmed, max 100 chars |
| `jobUrl`, `jobUrlNormalized` | `String` | Optional job posting URL |
| `location`, `workMode` | `String` | `workMode`: `onsite \| remote \| hybrid` |
| `salaryMin`, `salaryMax`, `currency` | `Number` / `String` | `currency` default `"INR"` |
| `source`, `priority` | `String` | `source`: `linkedin \| referral \| company_site \| job_board \| other`; `priority`: `low \| medium \| high` |
| `status` | `String` | `applied \| screening \| interview \| offer \| accepted \| rejected \| withdrawn` (default `"applied"`) |
| `appliedOn` | `Date` | Default `Date.now` |
| `notes`, `tags`, `jobDescription` | `String` / `[String]` | `tags` max 10, `notes` max 2000, `jobDescription` max 10000 |
| `resumeId` | `ObjectId` | Ref `Resume`, default `null` |
| `archivedAt` | `Date` | Soft-delete timestamp (`null` when active) |
| `statusHistory` | `[Subdocument]` | `{ from, to, at, note }` |
| `interviews` | `[Subdocument]` | `{ round, type, scheduledAt, durationMin, mode, locationOrLink, interviewer, notes, result }` |

**Indexes:**
- `{ userId: 1, status: 1, archivedAt: 1 }`
- `{ userId: 1, appliedOn: -1 }`
- `{ userId: 1, jobUrlNormalized: 1 }` (unique partial index where `jobUrlNormalized` is a string)

### 3. `Resume` (`src/models/resumeModel.js`)
| Field | Type | Notes |
|---|---|---|
| `userId` | `ObjectId` | Ref `User`, required |
| `title` | `String` | Required, max 100 chars |
| `template` | `String` | `classic \| modern \| compact` (default `"classic"`) |
| `isDefault` | `Boolean` | Partial unique index guarantees at most 1 default per user |
| `sections` | `Object` | `profile`, `education[]`, `experience[]`, `projects[]`, `skills[]`, `certifications[]` |

### 4. `Attachment` (`src/models/attachmentModel.js`)
| Field | Type | Notes |
|---|---|---|
| `userId` | `ObjectId` | Ref `User`, required |
| `applicationId` | `ObjectId` | Ref `Application`, required |
| `kind` | `String` | `cover_letter \| offer_letter \| other` (default `"other"`) |
| `originalName`, `storedName` | `String` | Random 16-byte hex filename on disk; original name preserved for download |
| `mimeType`, `sizeBytes` | `String` / `Number` | PDF, DOCX, PNG, JPG only; max 5 MB |

---

## v1 API Endpoints

**Base URL:** `/api/v1`  
All protected endpoints require header: `Authorization: Bearer <accessToken>`  
All user-owned queries are scoped by `req.user.sub` (accessing another user's resource returns `404`).

### Health
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/healthCheck` | Public | Verify server is running |

### Auth & Profile
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/register` | Public | Register a new user & return JWT |
| `POST` | `/login` | Public | Authenticate user & return JWT |
| `GET` | `/me` | JWT | Get logged-in user's profile |
| `PATCH` | `/me` | JWT | Update logged-in user's `name` and/or `email` |

### Applications, Status Pipeline & CSV Export
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/applications` | JWT | Create a new job application (starts in `applied`) |
| `GET` | `/applications` | JWT | List applications (`status`, `q`, `tag`, `source`, `priority`, `from`, `to`, `hasResume`, `archived`, `sort`, `page`, `limit`) |
| `GET` | `/applications/export.csv` | JWT | Stream matching applications as `applications-YYYY-MM-DD.csv` |
| `GET` | `/applications/:id` | JWT | Get full application detail (populates attached `resumeId`) |
| `PATCH` | `/applications/:id` | JWT | Edit application fields (blocked if archived) |
| `DELETE` | `/applications/:id` | JWT | Soft-archive application (`sets archivedAt`) |
| `PATCH` | `/applications/:id/status` | JWT | Atomic status transition + `statusHistory` update |
| `GET` | `/applications/:id/history` | JWT | Get status timeline with `daysInStage` |

**Allowed Status Transitions:**
- `applied` → `screening`, `interview`, `rejected`, `withdrawn`
- `screening` → `interview`, `rejected`, `withdrawn`
- `interview` → `offer`, `rejected`, `withdrawn`
- `offer` → `accepted`, `rejected`, `withdrawn`
- `accepted`, `rejected`, `withdrawn` → *(final states)*

### Interviews (Embedded Rounds)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/applications/:id/interviews` | JWT | Schedule a new round (auto-increments `round`) |
| `GET` | `/applications/:id/interviews` | JWT | List interview rounds for an application |
| `PATCH` | `/applications/:id/interviews/:interviewId` | JWT | Edit interview or set `result` (`passed`/`failed` only after `scheduledAt`) |
| `DELETE` | `/applications/:id/interviews/:interviewId` | JWT | Remove an interview round |

### Resumes & Application Attachment
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/resumes` | JWT | Create a resume (first resume becomes default) |
| `GET` | `/resumes` | JWT | List user's resumes |
| `GET` | `/resumes/:id` | JWT | Get full resume JSON for frontend preview/PDF print |
| `PATCH` | `/resumes/:id` | JWT | Update resume details, sections, or `isDefault` |
| `DELETE` | `/resumes/:id` | JWT | Delete resume (detaches from linked applications & promotes next default) |
| `PUT` | `/applications/:id/resume` | JWT | Attach a resume (`{ resumeId }`) to an application |
| `DELETE` | `/applications/:id/resume` | JWT | Detach resume from an application |

### File Attachments
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/applications/:id/attachments` | JWT | Upload file (`multipart/form-data`, field `file`, optional `kind`; max 10/app, 5 MB, PDF/DOCX/PNG/JPG) |
| `GET` | `/applications/:id/attachments` | JWT | List attachments for an application |
| `GET` | `/attachments/:id/download` | JWT | Stream attachment file with sanitized `Content-Disposition` |
| `DELETE` | `/attachments/:id` | JWT | Delete attachment record and file from disk |

### Mentor & Admin (RBAC)
| Method | Endpoint | Roles | Description |
|---|---|---|---|
| `GET` | `/mentor/students` | `mentor`, `admin` | List all students (paginated) |
| `GET` | `/mentor/students/:studentId/applications` | `mentor`, `admin` | Review a student's applications (read-only) |
| `GET` | `/mentor/students/:studentId/resumes` | `mentor`, `admin` | Review a student's resumes (read-only) |
| `GET` | `/admin/users` | `admin` | List all users (optional `?role=`) |
| `PATCH` | `/admin/users/:id/role` | `admin` | Update a user's role (`user \| mentor \| admin`) |
| `GET` | `/admin/stats` | `admin` | Platform-wide summary counts |

---

## Standard Response & Error Format

### Success
```json
{
  "success": true,
  "data": {},
  "meta": {},
  "error": {},
  "message": "Human readable message"
}
```
*(List endpoints include `meta: { page, limit, total, totalPages }`.)*

### Error
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": [{ "field": "email", "message": "email must be a valid email" }]
  }
}
```

### Error Codes
| Code | HTTP | Meaning |
|---|---|---|
| `VALIDATION_ERROR` | `400` | Request validation failed |
| `INVALID_ID` | `400` | Malformed MongoDB ObjectId |
| `INVALID_TRANSITION` | `400` | Status transition not allowed (includes `allowed` list) |
| `SAME_STATUS` | `400` | Target status equals current status |
| `UNAUTHORIZED` | `401` | Missing or invalid JWT |
| `TOKEN_EXPIRED` | `401` | Expired JWT |
| `FORBIDDEN` | `403` | Insufficient role permissions |
| `INVALID_CREDENTIALS` | `401` | Wrong email or password |
| `NOT_FOUND` | `404` | Resource missing or owned by another user |
| `EMAIL_TAKEN` | `409` | Email already registered |
| `DUPLICATE_APPLICATION` | `409` | Duplicate job URL for this user |
| `STATUS_CONFLICT` | `409` | Concurrent status update conflict |
| `APPLICATION_ARCHIVED` | `409` | Archived application cannot be modified |
| `FILE_TOO_LARGE` | `413` | Uploaded file exceeds `MAX_UPLOAD_MB` |
| `UNSUPPORTED_TYPE` | `415` | File MIME type not allowed |
| `INTERNAL_ERROR` | `500` | Unexpected server error |

---

## v2 Roadmap (Deferred / Future Enhancements)

The following features are intentionally scoped for **v2** and are not part of the v1 API:
1. **Auth Hardening:** Refresh token rotation with reuse detection, server-side logout/blacklist, and login rate limiting
2. **Password Management:** Forgot password & change password flows
3. **Reminders & Notifications:** Follow-up reminders, in-app notifications, and queue-based cron jobs with email delivery (Nodemailer
