import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";

dotenv.config();

import { User } from "../models/user.model.js";
import { Company } from "../models/company.model.js";
import { Job } from "../models/job.model.js";
import { Application } from "../models/application.model.js";
import { Recruiter } from "../models/recruiter.model.js";
import { Candidate } from "../models/candidate.model.js";

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/project";

async function seed() {
  console.log("========================================");
  console.log("  Recruiter & Candidate Data Seeder");
  console.log("========================================");
  console.log(`Target URI : ${MONGO_URI}`);
  console.log("");

  try {
    console.log("[1/4] Connecting to MongoDB...");
    await mongoose.connect(MONGO_URI);
    console.log("       Connected to:", mongoose.connection.name);
    console.log("");

    const hashedPassword = await bcrypt.hash("Test@123", 10);

    async function findOrCreateUser(role, fullname, email, phone, profile) {
      let user = await User.findOne({ email });
      if (!user) {
        user = await User.create({
          fullname,
          email,
          phoneNumber: phone,
          password: hashedPassword,
          role,
          profile,
        });
        console.log(`       Created User: ${fullname} (${email})`);
      } else {
        console.log(`       Found existing User: ${fullname}`);
      }
      return user;
    }

    async function findOrCreateCompany(name, userId) {
      let company = await Company.findOne({ name, userId });
      if (!company) {
        company = await Company.create({
          name,
          description: `${name} — leading company in its sector.`,
          website: `https://${name.toLowerCase().replace(/\s+/g, "")}.example.com`,
          location: "India",
          logo: "",
          userId,
        });
        console.log(`       Created Company: ${name}`);
      } else {
        console.log(`       Found existing Company: ${name}`);
      }
      return company;
    }

    async function findOrCreateJob(title, companyId, recruiterId) {
      let job = await Job.findOne({ title, company: companyId, created_by: recruiterId });
      if (!job) {
        job = await Job.create({
          title,
          description: `Exciting opportunity for ${title} role.`,
          requirements: ["Relevant experience required."],
          salary: 1000000,
          experienceLevel: 2,
          location: "India",
          jobType: "Full-time",
          position: 1,
          company: companyId,
          created_by: recruiterId,
          applications: [],
        });
        console.log(`       Created Job: ${title}`);
      } else {
        console.log(`       Found existing Job: ${title}`);
      }
      return job;
    }

    async function findOrCreateApplication(jobId, applicantId) {
      let app = await Application.findOne({ job: jobId, applicant: applicantId });
      if (!app) {
        app = await Application.create({
          job: jobId,
          applicant: applicantId,
          status: "pending",
        });
        await Job.findByIdAndUpdate(jobId, { $addToSet: { applications: app._id } });
        console.log(`       Created Application for Job`);
      } else {
        console.log(`       Found existing Application for Job`);
      }
      return app;
    }

    console.log("[2/4] Ensuring supporting records (Users, Companies, Jobs, Applications)...");
    console.log("");

    const recruiterUser1 = await findOrCreateUser(
      "recruiter",
      "Arjun Mehta",
      "arjun.recruiter@globaltech.com",
      9898767654,
      {
        bio: "Lead Technical Recruiter at GlobalTech.",
        profilePhoto: "",
      }
    );

    const recruiterUser2 = await findOrCreateUser(
      "recruiter",
      "Neha Gupta",
      "neha.recruiter@brightstart.io",
      9988771122,
      {
        bio: "Founder & HR head at BrightStart.",
        profilePhoto: "",
      }
    );

    const studentUser1 = await findOrCreateUser(
      "student",
      "Rohan Joshi",
      "rohan.joshi@college.edu",
      9665544332,
      {
        bio: "Pre-final year CS undergrad, open-source contributor.",
        skills: ["JavaScript", "TypeScript", "Go", "Rust", "PostgreSQL", "Docker"],
        resume: "",
        resumeOriginalName: "",
        profilePhoto: "",
      }
    );

    const studentUser2 = await findOrCreateUser(
      "student",
      "Ananya Iyer",
      "ananya.iyer@gmail.com",
      9443322110,
      {
        bio: "MBA-HR graduate transitioning into product management.",
        skills: ["Product Management", "SQL", "Figma", "Analytics", "Market Research"],
        resume: "",
        resumeOriginalName: "",
        profilePhoto: "",
      }
    );

    const studentUser3 = await findOrCreateUser(
      "student",
      "Karan Arora",
      "karan.arora@gmail.com",
      9002211334,
      {
        bio: "Self-taught backend engineer focused on distributed systems.",
        skills: ["Java", "Spring Boot", "AWS", "Kafka", "Redis", "Kubernetes"],
        resume: "",
        resumeOriginalName: "",
        profilePhoto: "",
      }
    );

    const company1 = await findOrCreateCompany("GlobalTech Pvt Ltd", recruiterUser1._id);
    await User.findByIdAndUpdate(recruiterUser1._id, { "profile.company": company1._id });

    const company2 = await findOrCreateCompany("BrightStart SaaS", recruiterUser2._id);
    await User.findByIdAndUpdate(recruiterUser2._id, { "profile.company": company2._id });

    const company3 = await findOrCreateCompany("CloudPeak Systems", recruiterUser1._id);

    const job1 = await findOrCreateJob("Senior Backend Engineer (Go)", company1._id, recruiterUser1._id);
    const job2 = await findOrCreateJob("Product Manager - Growth", company2._id, recruiterUser2._id);
    const job3 = await findOrCreateJob("AWS Cloud Engineer", company3._id, recruiterUser1._id);
    const job4 = await findOrCreateJob("Full-Stack Engineering Intern", company2._id, recruiterUser2._id);
    const job5 = await findOrCreateJob("Junior Java Developer", company1._id, recruiterUser1._id);

    const app1 = await findOrCreateApplication(job1._id, studentUser3._id);
    const app2 = await findOrCreateApplication(job2._id, studentUser2._id);
    const app3 = await findOrCreateApplication(job3._id, studentUser3._id);
    const app4 = await findOrCreateApplication(job4._id, studentUser1._id);
    const app5 = await findOrCreateApplication(job5._id, studentUser1._id);
    const app6 = await findOrCreateApplication(job1._id, studentUser1._id);

    console.log("");
    console.log("[3/4] Creating Recruiters and Candidates...");
    console.log("");

    const existingRecruiters = await Recruiter.countDocuments();
    const existingCandidates = await Candidate.countDocuments();

    if (existingRecruiters > 0) {
      console.log(`   ${existingRecruiters} Recruiter(s) already exist. Clearing old recruiter documents...`);
      await Recruiter.deleteMany({});
    }

    if (existingCandidates > 0) {
      console.log(`   ${existingCandidates} Candidate(s) already exist. Clearing old candidate documents...`);
      await Candidate.deleteMany({});
    }

    const rec1 = await Recruiter.create({
      firstName: "Arjun",
      lastName: "Mehta",
      email: "arjun.rec@globaltech.com",
      phone: 9898767654,
      userId: recruiterUser1._id,
      company: company1._id,
      postedJobs: [job1._id, job5._id],
      location: "Hyderabad, Telangana",
      designation: "Lead Technical Recruiter",
    });

    const rec2 = await Recruiter.create({
      firstName: "Neha",
      lastName: "Gupta",
      email: "neha.rec@brightstart.io",
      phone: 9988771122,
      userId: recruiterUser2._id,
      company: company2._id,
      postedJobs: [job2._id, job4._id],
      location: "Pune, Maharashtra",
      designation: "HR Head & Founder",
    });

    console.log(`      ✅ Created 2 Recruiters:`);
    console.log(`         • ${rec1.firstName} ${rec1.lastName} — ${rec1.designation}`);
    console.log(`         • ${rec2.firstName} ${rec2.lastName} — ${rec2.designation}`);
    console.log("");

    await Candidate.create({
      firstName: "Rohan",
      lastName: "Joshi",
      email: "rohan.cand@college.edu",
      phone: 9665544332,
      userId: studentUser1._id,
      skills: ["JavaScript", "TypeScript", "Go", "Rust", "PostgreSQL", "Docker"],
      experience: 0,
      education: "B.Tech Computer Science (Final Year)",
      resume: "",
      applications: [app4._id, app5._id, app6._id],
      savedJobs: [job2._id, job3._id],
      status: "active",
    });

    await Candidate.create({
      firstName: "Ananya",
      lastName: "Iyer",
      email: "ananya.cand@gmail.com",
      phone: 9443322110,
      userId: studentUser2._id,
      skills: ["Product Management", "SQL", "Figma", "Analytics", "Market Research"],
      experience: 1,
      education: "MBA - Human Resources",
      resume: "",
      applications: [app2._id],
      savedJobs: [job1._id],
      status: "hired",
    });

    await Candidate.create({
      firstName: "Karan",
      lastName: "Arora",
      email: "karan.cand@gmail.com",
      phone: 9002211334,
      userId: studentUser3._id,
      skills: ["Java", "Spring Boot", "AWS", "Kafka", "Redis", "Kubernetes"],
      experience: 2,
      education: "B.Tech Information Technology",
      resume: "",
      applications: [app1._id, app3._id],
      savedJobs: [job4._id, job5._id],
      status: "active",
    });

    console.log(`      ✅ Created 3 Candidates:`);
    console.log(`         • Rohan Joshi — status: active (0 yrs exp)`);
    console.log(`         • Ananya Iyer — status: hired (1 yr exp)`);
    console.log(`         • Karan Arora — status: active (2 yrs exp)`);
    console.log("");

    console.log("[4/4] Verifying inserted data...");
    const recruiterCount = await Recruiter.countDocuments();
    const candidateCount = await Candidate.countDocuments();
    const userCount = await User.countDocuments();
    const companyCount = await Company.countDocuments();
    const jobCount = await Job.countDocuments();
    const appCount = await Application.countDocuments();

    console.log("");
    console.log("========================================");
    console.log("   Seeding completed successfully!");
    console.log("========================================");
    console.log("");
    console.log(" Final database counts:");
    console.log(`   • Users        : ${userCount}`);
    console.log(`   • Companies    : ${companyCount}`);
    console.log(`   • Jobs         : ${jobCount}`);
    console.log(`   • Applications : ${appCount}`);
    console.log(`   • Recruiters   : ${recruiterCount}`);
    console.log(`   • Candidates   : ${candidateCount}`);
    console.log("");
    console.log(" 👉 Open MongoDB Compass → `project` database to explore.");
    console.log(`    Collections: recruiters, candidates`);

  } catch (error) {
    console.error("");
    console.error("========================================");
    console.error("   Seeding failed");
    console.error("========================================");
    console.error("");
    if (error.code === 11000) {
      console.error(" Duplicate key error:", error.keyPattern);
    } else if (error.message.includes("ECONNREFUSED") || error.message.includes("connect")) {
      console.error(" MongoDB not running on localhost:27017. Start MongoDB then retry.");
    }
    console.error("");
    console.error("Error:", error.message);
    process.exit(1);
  } finally {
    try {
      await mongoose.connection.close();
      console.log(" Connection closed.");
    } catch (_) {}
  }
}

seed();
