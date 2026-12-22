import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

import "../models/job.model.js";
import "../models/company.model.js";
import { User } from "../models/user.model.js";
import { Application } from "../models/application.model.js";
import { Interview } from "../models/interview.model.js";

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/project";

async function testInterview() {
  console.log("Connecting to MongoDB...");
  await mongoose.connect(MONGO_URI);

  const recruiterUser = await User.findOne({ email: "arjun.recruiter@globaltech.com" });
  if (!recruiterUser) {
    console.error("Recruiter user not found!");
    process.exit(1);
  }

  const appRecord = await Application.findOne().populate("job", "title created_by").populate("applicant", "firstName lastName email");
  if (!appRecord) {
    console.error("Application record not found!");
    process.exit(1);
  }

  console.log("Creating test interview with Google Meet link...");
  const scheduledAt = new Date(Date.now() + 86400000); // tomorrow

  const interview = await Interview.create({
    application: appRecord._id,
    recruiter: recruiterUser._id,
    candidate: appRecord.applicant._id,
    job: appRecord.job._id,
    scheduledAt,
    type: "online",
    meetingLink: "https://meet.google.com/abc-defg-hij",
    location: "",
    interviewer: "Arjun Mehta",
    notes: "Google Meet technical interview test.",
    status: "scheduled",
  });

  console.log("✅ Interview created successfully!");
  console.log("Interview ID:", interview._id);
  console.log("Meeting Link:", interview.meetingLink);
  console.log("Status:", interview.status);
  console.log("Scheduled At:", interview.scheduledAt);

  await mongoose.disconnect();
}

testInterview();
