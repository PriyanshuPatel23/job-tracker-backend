const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.3",
    info: {
      title: "Job Tracker API",
      version: "1.0.0",
      description: "REST API documentation for the Job Tracker backend.",
    },
    servers: [
      {
        url: "/api/v1",
        description: "API v1",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {
        RegisterRequest: {
          type: "object",
          required: ["name", "email", "password"],
          properties: {
            name: { type: "string", minLength: 3, maxLength: 30, example: "Jane Doe" },
            email: { type: "string", format: "email", example: "jane@example.com" },
            password: {
              type: "string",
              minLength: 8,
              description: "At least 8 characters with at least one letter and one number",
              example: "Secret123",
            },
          },
        },
        LoginRequest: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: { type: "string", format: "email", example: "jane@example.com" },
            password: { type: "string", minLength: 8, example: "Secret123" },
          },
        },
        UpdateMeRequest: {
          type: "object",
          minProperties: 1,
          properties: {
            name: { type: "string", minLength: 3, maxLength: 30, example: "Jane Smith" },
            email: { type: "string", format: "email", example: "jane.smith@example.com" },
          },
        },
        ApplicationCreateRequest: {
          type: "object",
          required: ["company", "role"],
          properties: {
            company: { type: "string", minLength: 1, maxLength: 100, example: "Acme Corp" },
            role: { type: "string", minLength: 1, maxLength: 100, example: "Backend Engineer" },
            jobUrl: {
              type: "string",
              format: "uri",
              pattern: "^https?://",
              maxLength: 2048,
              example: "https://in.linkedin.com/jobs",
            },
            location: { type: "string", example: "Remote" },
            workMode: { type: "string", enum: ["onsite", "remote", "hybrid"] },
            salaryMin: { type: "number", minimum: 0 },
            salaryMax: { type: "number", minimum: 0 },
            currency: { type: "string", example: "USD" },
            source: {
              type: "string",
              enum: ["linkedin", "referral", "company_site", "job_board", "other"],
            },
            priority: { type: "string", enum: ["low", "medium", "high"] },
            appliedOn: { type: "string", format: "date-time" },
            notes: { type: "string", maxLength: 2000 },
            tags: { type: "array", items: { type: "string" }, maxItems: 10 },
            jobDescription: { type: "string", maxLength: 10000 },
          },
        },
        ApplicationUpdateRequest: {
          type: "object",
          minProperties: 1,
          properties: {
            company: { type: "string", minLength: 1, maxLength: 100 },
            role: { type: "string", minLength: 1, maxLength: 100 },
            jobUrl: {
              type: "string",
              format: "uri",
              pattern: "^https?://",
              maxLength: 2048,
              example: "https://in.linkedin.com/jobs",
            },
            location: { type: "string" },
            workMode: { type: "string", enum: ["onsite", "remote", "hybrid"] },
            salaryMin: { type: "number", minimum: 0 },
            salaryMax: { type: "number", minimum: 0 },
            currency: { type: "string" },
            source: {
              type: "string",
              enum: ["linkedin", "referral", "company_site", "job_board", "other"],
            },
            priority: { type: "string", enum: ["low", "medium", "high"] },
            appliedOn: { type: "string", format: "date-time" },
            notes: { type: "string", maxLength: 2000 },
            tags: { type: "array", items: { type: "string" }, maxItems: 10 },
            jobDescription: { type: "string", maxLength: 10000 },
          },
        },
        UpdateStatusRequest: {
          type: "object",
          required: ["status"],
          properties: {
            status: {
              type: "string",
              enum: [
                "applied",
                "screening",
                "interview",
                "offer",
                "accepted",
                "rejected",
                "withdrawn",
              ],
              example: "interview",
            },
            note: { type: "string", maxLength: 500, example: "Technical screen scheduled" },
            at: {
              type: "string",
              format: "date-time",
              description: "Optional ISO date-time (defaults to current time; cannot be in the future or before the previous status change)",
            },
          },
        },
        InterviewCreateRequest: {
          type: "object",
          required: ["type", "scheduledAt"],
          properties: {
            type: {
              type: "string",
              enum: ["phone", "technical", "hr", "onsite", "other"],
              example: "technical",
            },
            scheduledAt: {
              type: "string",
              format: "date-time",
              example: "2026-12-05T10:00:00.000Z",
            },
            durationMin: { type: "integer", minimum: 1, example: 60 },
            mode: { type: "string", enum: ["online", "offline"], default: "online" },
            locationOrLink: { type: "string", example: "https://meet.google.com/abc-defg-hij" },
            interviewer: { type: "string", example: "Alex Rivera" },
            notes: { type: "string", example: "System design + Node.js" },
          },
        },
        InterviewUpdateRequest: {
          type: "object",
          minProperties: 1,
          properties: {
            type: { type: "string", enum: ["phone", "technical", "hr", "onsite", "other"] },
            scheduledAt: { type: "string", format: "date-time" },
            durationMin: { type: "integer", minimum: 1 },
            mode: { type: "string", enum: ["online", "offline"] },
            locationOrLink: { type: "string" },
            interviewer: { type: "string" },
            notes: { type: "string" },
            result: { type: "string", enum: ["pending", "passed", "failed"] },
          },
        },
        ResumeCreateRequest: {
          type: "object",
          required: ["title"],
          properties: {
            title: { type: "string", minLength: 1, maxLength: 100, example: "Backend Engineer Resume" },
            template: { type: "string", enum: ["classic", "modern", "compact"], default: "classic" },
            isDefault: { type: "boolean", example: true },
            sections: {
              type: "object",
              properties: {
                profile: { type: "object" },
                education: { type: "array", items: { type: "object" } },
                experience: { type: "array", items: { type: "object" } },
                projects: { type: "array", items: { type: "object" } },
                skills: { type: "array", items: { type: "object" } },
                certifications: { type: "array", items: { type: "object" } },
              },
            },
          },
        },
        ResumeUpdateRequest: {
          type: "object",
          minProperties: 1,
          properties: {
            title: { type: "string", minLength: 1, maxLength: 100 },
            template: { type: "string", enum: ["classic", "modern", "compact"] },
            isDefault: { type: "boolean" },
            sections: { type: "object" },
          },
        },
        AttachResumeRequest: {
          type: "object",
          required: ["resumeId"],
          properties: {
            resumeId: { type: "string", example: "6749a1b2c3d4e5f6a7b8c9d0" },
          },
        },
        UpdateRoleRequest: {
          type: "object",
          required: ["role"],
          properties: {
            role: { type: "string", enum: ["user", "mentor", "admin"], example: "mentor" },
          },
        },
      },
    },
    paths: {
      "/healthCheck": {
        get: {
          tags: ["Health"],
          summary: "Health check",
          responses: { 200: { description: "Service is healthy" } },
        },
      },
      "/register": {
        post: {
          tags: ["Auth"],
          summary: "Register a new user",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/RegisterRequest" },
              },
            },
          },
          responses: {
            201: { description: "User registered" },
            400: { description: "Validation error" },
          },
        },
      },
      "/login": {
        post: {
          tags: ["Auth"],
          summary: "Log in and receive a JWT",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/LoginRequest" },
              },
            },
          },
          responses: {
            200: { description: "Login successful" },
            401: { description: "Invalid credentials" },
          },
        },
      },
      "/me": {
        get: {
          tags: ["Users"],
          summary: "Get current authenticated user",
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: "Current user profile" },
            401: { description: "Unauthorized" },
          },
        },
        patch: {
          tags: ["Users"],
          summary: "Update current authenticated user",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/UpdateMeRequest" },
              },
            },
          },
          responses: {
            200: { description: "User updated" },
            400: { description: "Validation error" },
            401: { description: "Unauthorized" },
          },
        },
      },
      "/applications": {
        get: {
          tags: ["Applications"],
          summary: "List job applications with search, filters, sort, and pagination",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "status", in: "query", schema: { type: "string" }, description: "Comma-separated statuses" },
            { name: "q", in: "query", schema: { type: "string" }, description: "Search company or role" },
            { name: "tag", in: "query", schema: { type: "string" } },
            { name: "source", in: "query", schema: { type: "string", enum: ["linkedin", "referral", "company_site", "job_board", "other"] } },
            { name: "priority", in: "query", schema: { type: "string", enum: ["low", "medium", "high"] } },
            { name: "from", in: "query", schema: { type: "string", format: "date-time" } },
            { name: "to", in: "query", schema: { type: "string", format: "date-time" } },
            { name: "hasResume", in: "query", schema: { type: "string", enum: ["true", "false"] } },
            { name: "archived", in: "query", schema: { type: "string", enum: ["false", "true", "all"], default: "false" } },
            { name: "sort", in: "query", schema: { type: "string", enum: ["appliedOn", "-appliedOn", "company", "-company", "-updatedAt"], default: "-appliedOn" } },
            { name: "page", in: "query", schema: { type: "integer", minimum: 1, default: 1 } },
            { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 100, default: 20 } },
          ],
          responses: {
            200: { description: "Paginated applications list with meta" },
            400: { description: "Validation error" },
            401: { description: "Unauthorized" },
          },
        },
        post: {
          tags: ["Applications"],
          summary: "Create a job application",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ApplicationCreateRequest" },
              },
            },
          },
          responses: {
            201: { description: "Application created" },
            400: { description: "Validation error" },
            401: { description: "Unauthorized" },
            409: { description: "Duplicate application" },
          },
        },
      },
      "/applications/export.csv": {
        get: {
          tags: ["Applications"],
          summary: "Export matching applications as a streamed CSV file",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "status", in: "query", schema: { type: "string" } },
            { name: "q", in: "query", schema: { type: "string" } },
            { name: "tag", in: "query", schema: { type: "string" } },
            { name: "source", in: "query", schema: { type: "string", enum: ["linkedin", "referral", "company_site", "job_board", "other"] } },
            { name: "priority", in: "query", schema: { type: "string", enum: ["low", "medium", "high"] } },
            { name: "from", in: "query", schema: { type: "string", format: "date-time" } },
            { name: "to", in: "query", schema: { type: "string", format: "date-time" } },
            { name: "hasResume", in: "query", schema: { type: "string", enum: ["true", "false"] } },
            { name: "archived", in: "query", schema: { type: "string", enum: ["false", "true", "all"], default: "false" } },
            { name: "sort", in: "query", schema: { type: "string", enum: ["appliedOn", "-appliedOn", "company", "-company", "-updatedAt"], default: "-appliedOn" } },
          ],
          responses: {
            200: { description: "CSV file download (text/csv)" },
            401: { description: "Unauthorized" },
          },
        },
      },
      "/applications/{id}": {
        get: {
          tags: ["Applications"],
          summary: "Get a job application by ID",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "string" } },
          ],
          responses: {
            200: { description: "Application details" },
            401: { description: "Unauthorized" },
            404: { description: "Not found" },
          },
        },
        patch: {
          tags: ["Applications"],
          summary: "Update a job application",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "string" } },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ApplicationUpdateRequest" },
              },
            },
          },
          responses: {
            200: { description: "Application updated" },
            400: { description: "Validation error" },
            401: { description: "Unauthorized" },
            404: { description: "Not found" },
          },
        },
        delete: {
          tags: ["Applications"],
          summary: "Archive a job application",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "string" } },
          ],
          responses: {
            204: { description: "Application archived" },
            401: { description: "Unauthorized" },
            404: { description: "Not found" },
          },
        },
      },
      "/applications/{id}/status": {
        patch: {
          tags: ["Applications"],
          summary: "Update a job application's status",
          description:
            "Transitions an application's status and records it in statusHistory. Allowed transitions: applied -> [screening, interview, rejected, withdrawn]; screening -> [interview, rejected, withdrawn]; interview -> [offer, rejected, withdrawn]; offer -> [accepted, rejected, withdrawn].",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "string" } },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/UpdateStatusRequest" },
              },
            },
          },
          responses: {
            200: { description: "Application status updated" },
            400: { description: "Validation error or invalid status transition" },
            401: { description: "Unauthorized" },
            404: { description: "Not found" },
          },
        },
      },
      "/applications/{id}/history": {
        get: {
          tags: ["Applications"],
          summary: "Get status history for a job application",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "string" } },
          ],
          responses: {
            200: { description: "Application status history fetched" },
            401: { description: "Unauthorized" },
            404: { description: "Not found" },
          },
        },
      },
      "/applications/{id}/interviews": {
        post: {
          tags: ["Interviews"],
          summary: "Schedule an interview round for an application",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "string" } },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/InterviewCreateRequest" },
              },
            },
          },
          responses: {
            201: { description: "Interview scheduled" },
            400: { description: "Validation error" },
            401: { description: "Unauthorized" },
            404: { description: "Application not found" },
            409: { description: "Application archived" },
          },
        },
        get: {
          tags: ["Interviews"],
          summary: "List interview rounds for an application",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "string" } },
          ],
          responses: {
            200: { description: "Interviews fetched" },
            401: { description: "Unauthorized" },
            404: { description: "Application not found" },
          },
        },
      },
      "/applications/{id}/interviews/{interviewId}": {
        patch: {
          tags: ["Interviews"],
          summary: "Update an interview round or set result",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "string" } },
            { name: "interviewId", in: "path", required: true, schema: { type: "string" } },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/InterviewUpdateRequest" },
              },
            },
          },
          responses: {
            200: { description: "Interview updated" },
            400: { description: "Validation error" },
            401: { description: "Unauthorized" },
            404: { description: "Not found" },
            409: { description: "Application archived" },
          },
        },
        delete: {
          tags: ["Interviews"],
          summary: "Remove an interview round",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "string" } },
            { name: "interviewId", in: "path", required: true, schema: { type: "string" } },
          ],
          responses: {
            204: { description: "Interview removed" },
            401: { description: "Unauthorized" },
            404: { description: "Not found" },
          },
        },
      },
      "/applications/{id}/resume": {
        put: {
          tags: ["Applications"],
          summary: "Attach a resume to an application",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "string" } },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/AttachResumeRequest" },
              },
            },
          },
          responses: {
            200: { description: "Resume attached" },
            400: { description: "Validation error" },
            401: { description: "Unauthorized" },
            404: { description: "Application or resume not found" },
            409: { description: "Application archived" },
          },
        },
        delete: {
          tags: ["Applications"],
          summary: "Detach the resume from an application",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "string" } },
          ],
          responses: {
            204: { description: "Resume detached" },
            401: { description: "Unauthorized" },
            404: { description: "Application not found" },
          },
        },
      },
      "/resumes": {
        post: {
          tags: ["Resumes"],
          summary: "Create a resume",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResumeCreateRequest" },
              },
            },
          },
          responses: {
            201: { description: "Resume created" },
            400: { description: "Validation error" },
            401: { description: "Unauthorized" },
          },
        },
        get: {
          tags: ["Resumes"],
          summary: "List user's resumes",
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: "Resumes fetched" },
            401: { description: "Unauthorized" },
          },
        },
      },
      "/resumes/{id}": {
        get: {
          tags: ["Resumes"],
          summary: "Get full resume JSON by ID",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "string" } },
          ],
          responses: {
            200: { description: "Resume fetched" },
            401: { description: "Unauthorized" },
            404: { description: "Resume not found" },
          },
        },
        patch: {
          tags: ["Resumes"],
          summary: "Update a resume",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "string" } },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResumeUpdateRequest" },
              },
            },
          },
          responses: {
            200: { description: "Resume updated" },
            400: { description: "Validation error" },
            401: { description: "Unauthorized" },
            404: { description: "Resume not found" },
          },
        },
        delete: {
          tags: ["Resumes"],
          summary: "Delete a resume (detaches from any linked applications)",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "string" } },
          ],
          responses: {
            204: { description: "Resume deleted" },
            401: { description: "Unauthorized" },
            404: { description: "Resume not found" },
          },
        },
      },
      "/applications/{id}/attachments": {
        post: {
          tags: ["Attachments"],
          summary: "Upload an attachment (PDF, DOCX, PNG, JPG, max 5MB)",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "string" } },
          ],
          requestBody: {
            required: true,
            content: {
              "multipart/form-data": {
                schema: {
                  type: "object",
                  required: ["file"],
                  properties: {
                    file: { type: "string", format: "binary" },
                    kind: { type: "string", enum: ["cover_letter", "offer_letter", "other"], default: "other" },
                  },
                },
              },
            },
          },
          responses: {
            201: { description: "Attachment uploaded" },
            400: { description: "Validation error or attachment limit reached" },
            401: { description: "Unauthorized" },
            404: { description: "Application not found" },
            409: { description: "Application archived" },
            413: { description: "File too large" },
            415: { description: "Unsupported file type" },
          },
        },
        get: {
          tags: ["Attachments"],
          summary: "List attachments for an application",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "string" } },
          ],
          responses: {
            200: { description: "Attachments fetched" },
            401: { description: "Unauthorized" },
            404: { description: "Application not found" },
          },
        },
      },
      "/attachments/{id}/download": {
        get: {
          tags: ["Attachments"],
          summary: "Download an attachment file",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "string" } },
          ],
          responses: {
            200: { description: "Binary file stream" },
            401: { description: "Unauthorized" },
            404: { description: "Attachment not found" },
          },
        },
      },
      "/attachments/{id}": {
        delete: {
          tags: ["Attachments"],
          summary: "Delete an attachment record and file",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "string" } },
          ],
          responses: {
            204: { description: "Attachment deleted" },
            401: { description: "Unauthorized" },
            404: { description: "Attachment not found" },
          },
        },
      },
      "/mentor/students": {
        get: {
          tags: ["Mentor (RBAC)"],
          summary: "List all students (mentor or admin)",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "page", in: "query", schema: { type: "integer", minimum: 1, default: 1 } },
            { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 100, default: 20 } },
          ],
          responses: {
            200: { description: "Students fetched" },
            401: { description: "Unauthorized" },
            403: { description: "Forbidden (requires mentor or admin)" },
          },
        },
      },
      "/mentor/students/{studentId}/applications": {
        get: {
          tags: ["Mentor (RBAC)"],
          summary: "Review a student's applications (read-only, mentor or admin)",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "studentId", in: "path", required: true, schema: { type: "string" } },
          ],
          responses: {
            200: { description: "Student applications fetched" },
            401: { description: "Unauthorized" },
            403: { description: "Forbidden" },
            404: { description: "Student not found" },
          },
        },
      },
      "/mentor/students/{studentId}/resumes": {
        get: {
          tags: ["Mentor (RBAC)"],
          summary: "Review a student's resumes (read-only, mentor or admin)",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "studentId", in: "path", required: true, schema: { type: "string" } },
          ],
          responses: {
            200: { description: "Student resumes fetched" },
            401: { description: "Unauthorized" },
            403: { description: "Forbidden" },
            404: { description: "Student not found" },
          },
        },
      },
      "/admin/users": {
        get: {
          tags: ["Admin (RBAC)"],
          summary: "List all users (admin only)",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "role", in: "query", schema: { type: "string", enum: ["user", "mentor", "admin"] } },
            { name: "page", in: "query", schema: { type: "integer", minimum: 1, default: 1 } },
            { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 100, default: 20 } },
          ],
          responses: {
            200: { description: "Users fetched" },
            401: { description: "Unauthorized" },
            403: { description: "Forbidden (requires admin)" },
          },
        },
      },
      "/admin/users/{id}/role": {
        patch: {
          tags: ["Admin (RBAC)"],
          summary: "Update a user's role (admin only)",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "string" } },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/UpdateRoleRequest" },
              },
            },
          },
          responses: {
            200: { description: "User role updated" },
            400: { description: "Validation error" },
            401: { description: "Unauthorized" },
            403: { description: "Forbidden" },
            404: { description: "User not found" },
          },
        },
      },
      "/admin/stats": {
        get: {
          tags: ["Admin (RBAC)"],
          summary: "Get platform-wide summary statistics (admin only)",
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: "Platform stats fetched" },
            401: { description: "Unauthorized" },
            403: { description: "Forbidden" },
          },
        },
      },
    },
  },
  apis: ["./src/routes/**/*.js"],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;