import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

import { User } from "../models/user.model.js";
import { Company } from "../models/company.model.js";
import { Job } from "../models/job.model.js";

dotenv.config();

const uri = process.env.MONGO_URI || "mongodb://localhost:27017/project";

async function main() {
  await mongoose.connect(uri);
  const hashed = await bcrypt.hash("Test@123", 10);

  const recruiter = await User.findOneAndUpdate(
    { email: "demo.recruiter3@example.com" },
    {
      $set: {
        firstName: "Demo",
        lastName: "Recruiter",
        email: "demo.recruiter3@example.com",
        phoneNumber: 9876543210,
        password: hashed,
        role: "recruiter",
        experience: 0,
        profile: {
          bio: "Demo recruiter for testing experience validation.",
          skills: [],
          resume: "",
          resumeOriginalName: "",
          profilePhoto: "",
          designation: "Hiring Manager",
          location: "Hyderabad",
        },
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  const company = await Company.findOneAndUpdate(
    { name: "Demo Experience Labs" },
    {
      $set: {
        name: "Demo Experience Labs",
        description: "Demo company for testing experience matching.",
        website: "https://demoexperience.example.com",
        location: "Hyderabad, Telangana",
        logo: "",
        userId: recruiter._id,
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  await User.findByIdAndUpdate(recruiter._id, {
    $set: { "profile.company": company._id },
  });

  const job = await Job.findOneAndUpdate(
    { title: "Frontend Developer (3 Yrs)" },
    {
      $set: {
        title: "Frontend Developer (3 Yrs)",
        description: "Demo job requiring exactly 3 years of experience for validation testing.",
        requirements: [
          "3 years of frontend development experience.",
          "React knowledge required.",
        ],
        salary: 1500000,
        experienceLevel: 3,
        location: "Hyderabad, Telangana",
        jobType: "Full-time",
        position: 1,
        company: company._id,
        created_by: recruiter._id,
        applications: [],
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  const candidate = await User.findOneAndUpdate(
    { email: "candidate3years@example.com" },
    {
      $set: {
        firstName: "Test",
        lastName: "Candidate",
        email: "candidate3years@example.com",
        phoneNumber: 9123456789,
        password: hashed,
        role: "student",
        experience: 3,
        profile: {
          bio: "Candidate with exactly 3 years of experience for validation testing.",
          skills: ["React", "JavaScript", "CSS", "Node.js"],
          resume: "",
          resumeOriginalName: "",
          profilePhoto: "",
          designation: "Frontend Developer",
          location: "Hyderabad",
        },
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  console.log(JSON.stringify({
    recruiter: {
      email: recruiter.email,
      id: recruiter._id.toString(),
    },
    company: {
      name: company.name,
      id: company._id.toString(),
    },
    job: {
      title: job.title,
      experienceLevel: job.experienceLevel,
    },
    candidate: {
      email: candidate.email,
      experience: candidate.experience,
    },
  }, null, 2));

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("Failed to create demo experience data:", err);
  process.exit(1);
});
