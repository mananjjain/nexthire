import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import connectDB from "./utils/db.js";

dotenv.config();

import { User } from "./models/user.model.js";
import { Candidate } from "./models/candidate.model.js";
import { Recruiter } from "./models/recruiter.model.js";
import { Company } from "./models/company.model.js";
import { Job } from "./models/job.model.js";
import { Application } from "./models/application.model.js";
import { Interview } from "./models/interview.model.js";
import { Notification } from "./models/notification.model.js";

import userRoutes from "./routes/user.routes.js";
import candidateRoutes from "./routes/candidate.routes.js";
import recruiterRoutes from "./routes/recruiter.routes.js";
import companyRoutes from "./routes/company.routes.js";
import jobRoutes from "./routes/job.routes.js";
import applicationRoutes from "./routes/application.routes.js";
import authRoutes from "./routes/auth.routes.js";
import userAuthRoutes from "./routes/user.routes-auth.js";
import applyRoutes from "./routes/apply.routes.js";
import jobPublicRoutes from "./routes/job-public.routes.js";
import recruiterPortalRoutes from "./routes/recruiter.portal.routes.js";

const app = express();
const PORT = process.env.PORT || 5001;

app.use(helmet());
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:3000",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
  "http://127.0.0.1:3000",
];
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin) || origin.startsWith("http://localhost:")) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get("/", (req, res) => {
  res.status(200).json({
    status: "ok",
    project: "Job Portal (MERN) — Phase 2",
    database: mongoose.connection.readyState === 1 ? "connected" : "connecting",
    collections: {
      User: User.schema.paths ? Object.keys(User.schema.paths).filter(k => !k.startsWith("_")) : [],
      Candidate: Candidate.schema.paths ? Object.keys(Candidate.schema.paths).filter(k => !k.startsWith("_")) : [],
      Recruiter: Recruiter.schema.paths ? Object.keys(Recruiter.schema.paths).filter(k => !k.startsWith("_")) : [],
      Company: Company.schema.paths ? Object.keys(Company.schema.paths).filter(k => !k.startsWith("_")) : [],
      Job: Job.schema.paths ? Object.keys(Job.schema.paths).filter(k => !k.startsWith("_")) : [],
      Application: Application.schema.paths ? Object.keys(Application.schema.paths).filter(k => !k.startsWith("_")) : [],
      Interview: Interview.schema.paths ? Object.keys(Interview.schema.paths).filter(k => !k.startsWith("_")) : [],
      Notification: Notification.schema.paths ? Object.keys(Notification.schema.paths).filter(k => !k.startsWith("_")) : [],
    },
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/user", userAuthRoutes);
app.use("/api/apply", applyRoutes);
app.use("/api/jobs/public", jobPublicRoutes);
app.use("/api/recruiter", recruiterPortalRoutes);
app.use("/api/users", userRoutes);
app.use("/api/candidates", candidateRoutes);
app.use("/api/recruiters", recruiterRoutes);
app.use("/api/companies", companyRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/applications", applicationRoutes);

app.use((err, req, res, next) => {
  console.error("Server Error:", err);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log("");
    console.log("========================================");
    console.log("  Job Portal Backend — Phase 2");
    console.log("========================================");
    console.log(`  Server: http://localhost:${PORT}`);
    console.log(`  DB    : ${process.env.MONGO_URI}`);
    console.log("");
    console.log("  Phase 2 Auth Routes:");
    console.log(`    POST           /api/auth/register`);
    console.log(`    POST           /api/auth/login`);
    console.log(`    POST           /api/auth/logout`);
    console.log(`    GET            /api/auth/me`);
    console.log(`    GET            /api/users-auth/me/profile`);
    console.log(`    POST           /api/users-auth/upload-resume`);
    console.log(`    GET            /api/users-auth/applications (student)`);
    console.log(`    POST           /api/apply/:jobId (student)`);
    console.log(`    GET            /api/jobs-public`);
    console.log(`    GET            /api/jobs-public/:id`);
    console.log("");
    console.log("  Phase 1 CRUD Routes:");
    console.log(`    GET/POST       /api/users`);
    console.log(`    GET/PUT/DELETE /api/users/:id`);
    console.log(`    GET/POST       /api/candidates`);
    console.log(`    GET/PUT/DELETE /api/candidates/:id`);
    console.log(`    GET/POST       /api/recruiters`);
    console.log(`    GET/PUT/DELETE /api/recruiters/:id`);
    console.log(`    GET/POST       /api/companies`);
    console.log(`    GET/PUT/DELETE /api/companies/:id`);
    console.log(`    GET/POST       /api/jobs`);
    console.log(`    GET/PUT/DELETE /api/jobs/:id`);
    console.log(`    GET/POST       /api/applications`);
    console.log(`    GET/PUT/DELETE /api/applications/:id`);
    console.log("");
  });
});
