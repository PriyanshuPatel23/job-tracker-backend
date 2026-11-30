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
    },
  },
  apis: ["./src/routes/**/*.js"],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;