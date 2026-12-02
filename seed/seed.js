const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const { ConnectDB } = require("../src/config/dbConfig");
const { BCRYPT_SYNC } = require("../src/config/envConfig");
const User = require("../src/models/userModel");
const Resume = require("../src/models/resumeModel");
const Application = require("../src/models/applicationModel");
const Attachment = require("../src/models/attachmentModel");

const daysAgo = (days) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
};

const seed = async () => {
  try {
    await ConnectDB();

    // Clear existing collections for a clean dev seed
    await Promise.all([
      User.deleteMany({}),
      Resume.deleteMany({}),
      Application.deleteMany({}),
      Attachment.deleteMany({}),
    ]);

    const saltRounds = BCRYPT_SYNC || 10;

    // 1. Seed Users (all 3 RBAC roles)
    const [adminPassword, mentorPassword, studentPassword] = await Promise.all([
      bcrypt.hash("Admin123", saltRounds),
      bcrypt.hash("Mentor123", saltRounds),
      bcrypt.hash("Student123", saltRounds),
    ]);

    const [admin, mentor, student] = await User.create([
      {
        name: "Platform Admin",
        email: "admin@jobtracker.dev",
        password: adminPassword,
        role: "admin",
      },
      {
        name: "Career Mentor",
        email: "mentor@jobtracker.dev",
        password: mentorPassword,
        role: "mentor",
      },
      {
        name: "Demo Student",
        email: "student@jobtracker.dev",
        password: studentPassword,
        role: "user",
      },
    ]);

    // 2. Seed Resumes for the demo student
    const [backendResume, fullstackResume] = await Resume.create([
      {
        userId: student._id,
        title: "Backend Engineer Resume",
        template: "modern",
        isDefault: true,
        sections: {
          profile: {
            fullName: "Demo Student",
            headline: "Node.js & MongoDB Backend Developer",
            email: "student@jobtracker.dev",
            phone: "+91-9876543210",
            location: "Bengaluru, India",
            links: [
              { label: "GitHub", url: "https://github.com/demo-student" },
              { label: "LinkedIn", url: "https://linkedin.com/in/demo-student" },
            ],
            summary:
              "Backend developer experienced in Node.js, Express, MongoDB, and REST API design.",
          },
          education: [
            {
              institution: "State Engineering University",
              degree: "B.Tech",
              field: "Computer Science",
              startYear: 2022,
              endYear: 2026,
              grade: "8.6 CGPA",
            },
          ],
          experience: [
            {
              company: "CloudScale Labs",
              role: "Backend Intern",
              location: "Remote",
              startDate: new Date("2026-01-15"),
              endDate: new Date("2026-05-30"),
              current: false,
              bullets: [
                "Built RESTful APIs with Express and Mongoose with Joi request validation",
                "Reduced query latency by 35% by adding compound MongoDB indexes",
              ],
            },
          ],
          projects: [
            {
              name: "Job Tracker API",
              link: "https://github.com/demo-student/job-tracker-api",
              techStack: ["Node.js", "Express", "MongoDB", "JWT", "Swagger"],
              bullets: [
                "Implemented 4-layer architecture with RBAC, CSV streaming export, and file uploads",
              ],
            },
          ],
          skills: [
            { category: "Backend", items: ["Node.js", "Express", "MongoDB", "Mongoose", "REST APIs"] },
            { category: "Tools", items: ["Git", "Postman", "Swagger", "Jest"] },
          ],
          certifications: [
            {
              name: "MongoDB Node.js Developer Path",
              issuer: "MongoDB University",
              year: 2026,
              link: "https://learn.mongodb.com",
            },
          ],
        },
      },
      {
        userId: student._id,
        title: "Fullstack Developer Resume",
        template: "classic",
        isDefault: false,
        sections: {
          profile: {
            fullName: "Demo Student",
            headline: "MERN Stack Developer",
            email: "student@jobtracker.dev",
            location: "Bengaluru, India",
            summary: "Full-stack developer building React + Node.js applications.",
          },
          skills: [
            { category: "Fullstack", items: ["React", "Node.js", "Express", "MongoDB"] },
          ],
        },
      },
    ]);

    // 3. Seed Sample Applications across all statuses
    const sampleApps = [
      {
        company: "Acme Cloud",
        role: "Backend Engineer",
        jobUrl: "https://acmecloud.example.com/jobs/101",
        location: "Bengaluru",
        workMode: "hybrid",
        salaryMin: 900000,
        salaryMax: 1300000,
        currency: "INR",
        source: "linkedin",
        priority: "high",
        status: "interview",
        appliedOn: daysAgo(14),
        resumeId: backendResume._id,
        tags: ["nodejs", "mongodb"],
        notes: "Strong match for Express + MongoDB stack.",
        statusHistory: [
          { from: null, to: "applied", at: daysAgo(14) },
          { from: "applied", to: "screening", at: daysAgo(10), note: "HR call cleared" },
          { from: "screening", to: "interview", at: daysAgo(5), note: "Technical round scheduled" },
        ],
        interviews: [
          {
            round: 1,
            type: "phone",
            scheduledAt: daysAgo(10),
            durationMin: 30,
            mode: "online",
            interviewer: "Priya Sharma",
            result: "passed",
            notes: "Discussed internship and API projects",
          },
          {
            round: 2,
            type: "technical",
            scheduledAt: daysAgo(-2), // upcoming in 2 days
            durationMin: 60,
            mode: "online",
            locationOrLink: "https://meet.google.com/demo-round-2",
            interviewer: "Rohan Mehta",
            result: "pending",
          },
        ],
      },
      {
        company: "FinStack Technologies",
        role: "Node.js Developer",
        jobUrl: "https://finstack.example.com/careers/node-dev",
        location: "Remote",
        workMode: "remote",
        salaryMin: 1000000,
        salaryMax: 1400000,
        currency: "INR",
        source: "referral",
        priority: "high",
        status: "offer",
        appliedOn: daysAgo(22),
        resumeId: backendResume._id,
        tags: ["nodejs", "fintech"],
        statusHistory: [
          { from: null, to: "applied", at: daysAgo(22) },
          { from: "applied", to: "screening", at: daysAgo(18) },
          { from: "screening", to: "interview", at: daysAgo(12) },
          { from: "interview", to: "offer", at: daysAgo(2), note: "Verbal offer received" },
        ],
      },
      {
        company: "PixelCraft Studio",
        role: "Fullstack Engineer",
        jobUrl: "https://pixelcraft.example.com/jobs/fs-22",
        location: "Pune",
        workMode: "onsite",
        salaryMin: 700000,
        salaryMax: 1000000,
        currency: "INR",
        source: "company_site",
        priority: "medium",
        status: "screening",
        appliedOn: daysAgo(8),
        resumeId: fullstackResume._id,
        tags: ["mern", "react"],
        statusHistory: [
          { from: null, to: "applied", at: daysAgo(8) },
          { from: "applied", to: "screening", at: daysAgo(4), note: "Recruiter reached out" },
        ],
      },
      {
        company: "DataPulse AI",
        role: "Junior Backend Developer",
        jobUrl: "https://datapulse.example.com/jobs/backend-jr",
        location: "Hyderabad",
        workMode: "hybrid",
        salaryMin: 800000,
        salaryMax: 1100000,
        currency: "INR",
        source: "job_board",
        priority: "medium",
        status: "applied",
        appliedOn: daysAgo(3),
        resumeId: backendResume._id,
        tags: ["express", "api"],
        statusHistory: [{ from: null, to: "applied", at: daysAgo(3) }],
      },
      {
        company: "NexaCommerce",
        role: "Software Engineer I",
        jobUrl: "https://nexacommerce.example.com/jobs/sde1",
        location: "Bengaluru",
        workMode: "onsite",
        source: "linkedin",
        priority: "high",
        status: "accepted",
        appliedOn: daysAgo(35),
        resumeId: backendResume._id,
        tags: ["nodejs", "ecommerce"],
        statusHistory: [
          { from: null, to: "applied", at: daysAgo(35) },
          { from: "applied", to: "interview", at: daysAgo(25) },
          { from: "interview", to: "offer", at: daysAgo(15) },
          { from: "offer", to: "accepted", at: daysAgo(7), note: "Signed offer letter" },
        ],
      },
      {
        company: "Orbit Systems",
        role: "API Engineer",
        jobUrl: "https://orbitsystems.example.com/jobs/api",
        location: "Remote",
        workMode: "remote",
        source: "linkedin",
        priority: "low",
        status: "rejected",
        appliedOn: daysAgo(20),
        tags: ["backend"],
        statusHistory: [
          { from: null, to: "applied", at: daysAgo(20) },
          { from: "applied", to: "rejected", at: daysAgo(12), note: "Position filled" },
        ],
      },
      {
        company: "Vertex Logistics",
        role: "MERN Developer",
        jobUrl: "https://vertex.example.com/jobs/mern",
        location: "Mumbai",
        workMode: "hybrid",
        source: "job_board",
        priority: "low",
        status: "withdrawn",
        appliedOn: daysAgo(18),
        archivedAt: daysAgo(5),
        tags: ["mern"],
        statusHistory: [
          { from: null, to: "applied", at: daysAgo(18) },
          { from: "applied", to: "withdrawn", at: daysAgo(5), note: "Withdrew after another offer" },
        ],
      },
    ];

    await Application.create(
      sampleApps.map((app) => ({ ...app, userId: student._id }))
    );

    console.log("Database seeded successfully!");
    console.log("Demo accounts:");
    console.log(`  Admin   : ${admin.email} / Admin123`);
    console.log(`  Mentor  : ${mentor.email} / Mentor123`);
    console.log(`  Student : ${student.email} / Student123`);
    console.log(`Created 2 resumes and ${sampleApps.length} applications.`);

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("Seed error:", error);
    await mongoose.connection.close();
    process.exit(1);
  }
};

seed();
