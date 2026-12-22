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
  console.log("  MongoDB Data Seeder");
  console.log("========================================");
  console.log(`Target URI : ${MONGO_URI}`);
  console.log("");

  try {
    console.log("[1/6] Connecting to MongoDB...");
    await mongoose.connect(MONGO_URI);
    console.log("       Connected to:", mongoose.connection.name);
    console.log("");

    const existingUsers = await User.countDocuments();
    const existingCompanies = await Company.countDocuments();
    const existingJobs = await Job.countDocuments();
    const existingApps = await Application.countDocuments();
    const existingRecruiters = await Recruiter.countDocuments();
    const existingCandidates = await Candidate.countDocuments();

    if (existingUsers + existingCompanies + existingJobs + existingApps + existingRecruiters + existingCandidates > 0) {
      console.log("  Existing data found:");
      console.log(`   - Users       : ${existingUsers}`);
      console.log(`   - Companies   : ${existingCompanies}`);
      console.log(`   - Jobs        : ${existingJobs}`);
      console.log(`   - Applications: ${existingApps}`);
      console.log(`   - Recruiters  : ${existingRecruiters}`);
      console.log(`   - Candidates  : ${existingCandidates}`);
      console.log("");
      console.log("   Seeder will ADD NEW sample data alongside existing data.");
      console.log("");
    }

    console.log("[2/6] Hashing passwords & creating Users...");
    const hashedPassword = await bcrypt.hash("Test@123", 10);

    const recruiter1 = await User.create({
      firstName: "Arjun",
      lastName: "Mehta",
      email: "arjun.recruiter@globaltech.com",
      phoneNumber: 9898767654,
      password: hashedPassword,
      role: "recruiter",
      profile: {
        bio: "Lead Technical Recruiter at GlobalTech — we hire for product engineering, data science and design teams across PAN India.",
        profilePhoto: "",
      },
    });

    const recruiter2 = await User.create({
      firstName: "Neha",
      lastName: "Gupta",
      email: "neha.recruiter@brightstart.io",
      phoneNumber: 9988771122,
      password: hashedPassword,
      role: "recruiter",
      profile: {
        bio: "Founder & HR head at BrightStart — a YC-backed SaaS startup hiring aggressively for our 2026 teams.",
        profilePhoto: "",
      },
    });

    const student1 = await User.create({
      firstName: "Rohan",
      lastName: "Joshi",
      email: "rohan.joshi@college.edu",
      phoneNumber: 9665544332,
      password: hashedPassword,
      role: "student",
      profile: {
        bio: "Pre-final year CS undergrad, open-source contributor, building side-projects in Go and Rust. Active on GitHub.",
        skills: ["JavaScript", "TypeScript", "Go", "Rust", "PostgreSQL", "Docker"],
        resume: "",
        resumeOriginalName: "",
        profilePhoto: "",
      },
    });

    const student2 = await User.create({
      firstName: "Ananya",
      lastName: "Iyer",
      email: "ananya.iyer@gmail.com",
      phoneNumber: 9443322110,
      password: hashedPassword,
      role: "student",
      profile: {
        bio: "MBA-HR graduate transitioning into product management. Previously interned at a fintech startup as a Product Analyst.",
        skills: ["Product Management", "SQL", "Figma", "Analytics", "Market Research"],
        resume: "",
        resumeOriginalName: "",
        profilePhoto: "",
      },
    });

    const student3 = await User.create({
      firstName: "Karan",
      lastName: "Arora",
      email: "karan.arora@gmail.com",
      phoneNumber: 9002211334,
      password: hashedPassword,
      role: "student",
      profile: {
        bio: "Self-taught backend engineer focused on distributed systems and cloud-native architectures. AWS Certified Solutions Architect.",
        skills: ["Java", "Spring Boot", "AWS", "Kafka", "Redis", "Kubernetes"],
        resume: "",
        resumeOriginalName: "",
        profilePhoto: "",
      },
    });

    console.log(`      Created 5 users (2 recruiters, 3 students)`);
    console.log(`         Password for all: Test@123`);
    console.log("");

    console.log("[3/6] Creating Companies (linked to recruiters)...");

    const company1 = await Company.create({
      name: "GlobalTech Pvt Ltd",
      description: "GlobalTech is an MNC with 10,000+ employees, delivering IT services, consulting and digital transformation to Fortune 500 clients globally.",
      website: "https://globaltech.example.com",
      location: "Hyderabad, Telangana",
      logo: "",
      userId: recruiter1._id,
    });

    await User.findByIdAndUpdate(recruiter1._id, { "profile.company": company1._id });

    const company2 = await Company.create({
      name: "BrightStart SaaS",
      description: "BrightStart is a Y-Combinator and Sequoia-backed SaaS startup building a no-code platform for teams. Our user base grew 5x in 2025!",
      website: "https://brightstart.example.com",
      location: "Pune, Maharashtra",
      logo: "",
      userId: recruiter2._id,
    });

    await User.findByIdAndUpdate(recruiter2._id, { "profile.company": company2._id });

    const company3 = await Company.create({
      name: "CloudPeak Systems",
      description: "CloudPeak Systems builds enterprise-grade cloud infrastructure tooling. Customers include the largest banks and telecom providers.",
      website: "https://cloudpeak.example.com",
      location: "Bengaluru, Karnataka",
      logo: "",
      userId: recruiter1._id,
    });

    console.log(`      Created 3 companies`);
    console.log("");

    console.log("[4/6] Creating Jobs (linked to companies & recruiters)...");

    const job1 = await Job.create({
      title: "Senior Backend Engineer (Go)",
      description: "Join our core infrastructure team and build high-throughput services powering millions of daily transactions. Work on distributed caching, message queues and database sharding.",
      requirements: [
        "3+ years of backend development experience",
        "Expertise in Go (Golang) or similar systems language",
        "Strong understanding of PostgreSQL / MySQL indexing and query tuning",
        "Hands-on experience with Redis, Kafka / RabbitMQ",
        "Experience with Kubernetes or containerised deployments"
      ],
      salary: 2200000,
      experienceLevel: 3,
      location: "Hyderabad, Telangana (Hybrid)",
      jobType: "Full-time",
      position: 2,
      company: company1._id,
      created_by: recruiter1._id,
      applications: [],
    });

    const job2 = await Job.create({
      title: "Product Manager - Growth",
      description: "Drive user acquisition and retention experiments for our flagship no-code product. Own the growth roadmap end-to-end, from ideation to launch.",
      requirements: [
        "2+ years of Product Management experience in a SaaS or consumer-tech startup",
        "Strong data-driven decision making (SQL, Mixpanel/Amplitude)",
        "Proven track record of launching impactful experiments",
        "Excellent stakeholder communication skills"
      ],
      salary: 1800000,
      experienceLevel: 2,
      location: "Pune, Maharashtra",
      jobType: "Full-time",
      position: 1,
      company: company2._id,
      created_by: recruiter2._id,
      applications: [],
    });

    const job3 = await Job.create({
      title: "AWS Cloud Engineer",
      description: "Design, deploy and maintain mission-critical workloads on AWS for enterprise clients. Work with Lambda, ECS/EKS, Terraform and AWS-native services.",
      requirements: [
        "2+ years hands-on AWS experience",
        "AWS Certified Solutions Architect (Associate) or above",
        "Infrastructure-as-Code: Terraform / CloudFormation",
        "Strong networking fundamentals (VPC, DNS, Load balancing)",
        "Experience with CI/CD pipelines (GitHub Actions / Jenkins)"
      ],
      salary: 1600000,
      experienceLevel: 2,
      location: "Bengaluru, Karnataka",
      jobType: "Full-time",
      position: 3,
      company: company3._id,
      created_by: recruiter1._id,
      applications: [],
    });

    const job4 = await Job.create({
      title: "Full-Stack Engineering Intern",
      description: "3-month paid internship — build internal tools and customer-facing features alongside our senior engineering team with mentorship.",
      requirements: [
        "Currently pursuing B.Tech / M.Tech / MCA",
        "Knowledge of JavaScript/TypeScript + Node.js or Python",
        "Familiarity with React, Vue or similar frontend framework",
        "Curious, hands-on learner with a side-project or portfolio"
      ],
      salary: 25000,
      experienceLevel: 0,
      location: "Remote (India)",
      jobType: "Internship",
      position: 4,
      company: company2._id,
      created_by: recruiter2._id,
      applications: [],
    });

    const job5 = await Job.create({
      title: "Junior Java Developer",
      description: "Build enterprise Java microservices for a banking client. Follow best practices with Spring Boot, JUnit and clean architecture.",
      requirements: [
        "0-1 years of Java / Spring Boot experience (freshers welcome)",
        "Good understanding of OOP and design patterns",
        "Basics of SQL and relational databases",
        "Knowledge of RESTful API design"
      ],
      salary: 650000,
      experienceLevel: 0,
      location: "Hyderabad, Telangana",
      jobType: "Full-time",
      position: 5,
      company: company1._id,
      created_by: recruiter1._id,
      applications: [],
    });

    console.log(`      Created 5 jobs`);
    console.log("");

    console.log("[5/6] Creating Applications (students → jobs)...");

    const app1 = await Application.create({
      job: job1._id,
      applicant: student3._id,
      status: "pending",
    });
    await Job.findByIdAndUpdate(job1._id, { $push: { applications: app1._id } });

    const app2 = await Application.create({
      job: job2._id,
      applicant: student2._id,
      status: "accepted",
    });
    await Job.findByIdAndUpdate(job2._id, { $push: { applications: app2._id } });

    const app3 = await Application.create({
      job: job3._id,
      applicant: student3._id,
      status: "pending",
    });
    await Job.findByIdAndUpdate(job3._id, { $push: { applications: app3._id } });

    const app4 = await Application.create({
      job: job4._id,
      applicant: student1._id,
      status: "pending",
    });
    await Job.findByIdAndUpdate(job4._id, { $push: { applications: app4._id } });

    const app5 = await Application.create({
      job: job5._id,
      applicant: student1._id,
      status: "rejected",
    });
    await Job.findByIdAndUpdate(job5._id, { $push: { applications: app5._id } });

    const app6 = await Application.create({
      job: job1._id,
      applicant: student1._id,
      status: "pending",
    });
    await Job.findByIdAndUpdate(job1._id, { $push: { applications: app6._id } });

    console.log(`      ✅ Created 6 applications across 5 jobs`);
    console.log("");

    console.log("[6/8] Creating Recruiters (linked to Users & Companies)...");

    const rec1 = await Recruiter.create({
      firstName: "Arjun",
      lastName: "Mehta",
      email: "arjun.rec@globaltech.com",
      phone: 9898767654,
      userId: recruiter1._id,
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
      userId: recruiter2._id,
      company: company2._id,
      postedJobs: [job2._id, job4._id],
      location: "Pune, Maharashtra",
      designation: "HR Head & Founder",
    });

    console.log(`      ✅ Created 2 recruiters`);
    console.log("");

    console.log("[7/8] Creating Candidates (linked to Users, Applications & Jobs)...");

    await Candidate.create({
      firstName: "Rohan",
      lastName: "Joshi",
      email: "rohan.cand@college.edu",
      phone: 9665544332,
      userId: student1._id,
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
      userId: student2._id,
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
      userId: student3._id,
      skills: ["Java", "Spring Boot", "AWS", "Kafka", "Redis", "Kubernetes"],
      experience: 2,
      education: "B.Tech Information Technology",
      resume: "",
      applications: [app1._id, app3._id],
      savedJobs: [job4._id, job5._id],
      status: "active",
    });

    console.log(`      ✅ Created 3 candidates`);
    console.log("");

    console.log("[8/8] Verifying inserted data...");
    const userCount = await User.countDocuments();
    const companyCount = await Company.countDocuments();
    const jobCount = await Job.countDocuments();
    const appCount = await Application.countDocuments();
    const recruiterCount = await Recruiter.countDocuments();
    const candidateCount = await Candidate.countDocuments();

    console.log("");
    console.log("========================================");
    console.log("   All data inserted successfully!");
    console.log("========================================");
    console.log("");
    console.log(" Final counts:");
    console.log(`   • Users        : ${userCount}`);
    console.log(`   • Companies    : ${companyCount}`);
    console.log(`   • Jobs         : ${jobCount}`);
    console.log(`   • Applications : ${appCount}`);
    console.log(`   • Recruiters   : ${recruiterCount}`);
    console.log(`   • Candidates   : ${candidateCount}`);
    console.log("");
    console.log(" Login credentials (same password for all sample users):");
    console.log(`   Password: Test@123`);
    console.log("");
    console.log(" Recruiters:");
    console.log(`   • ${rec1.firstName} ${rec1.lastName}  → ${rec1.email}  (${rec1.designation})`);
    console.log(`   • ${rec2.firstName} ${rec2.lastName}  → ${rec2.email}  (${rec2.designation})`);
    console.log("");
    console.log(" Companies:");
    console.log(`   • ${company1.name}  (${company1.location})`);
    console.log(`   • ${company2.name}  (${company2.location})`);
    console.log(`   • ${company3.name}  (${company3.location})`);
    console.log("");
    console.log(" Jobs:");
    console.log(`   • ${job1.title} @ ${company1.name}  | Salary: ₹${job1.salary}/yr | Type: ${job1.jobType}`);
    console.log(`   • ${job2.title} @ ${company2.name}  | Salary: ₹${job2.salary}/yr | Type: ${job2.jobType}`);
    console.log(`   • ${job3.title} @ ${company3.name}  | Salary: ₹${job3.salary}/yr | Type: ${job3.jobType}`);
    console.log(`   • ${job4.title} @ ${company2.name}  | Stipend: ₹${job4.salary}/mo | Type: ${job4.jobType}`);
    console.log(`   • ${job5.title} @ ${company1.name}  | Salary: ₹${job5.salary}/yr | Type: ${job5.jobType}`);
    console.log("");
    console.log(" Applications (statuses):");
    console.log(`   • pending  : 4`);
    console.log(`   • accepted : 1`);
    console.log(`   • rejected : 1`);
    console.log("");
    console.log("👉 Open MongoDB Compass → `project` database to explore the data.");

  } catch (error) {
    console.error("");
    console.error("========================================");
    console.error("   Seeding failed");
    console.error("========================================");
    console.error("");
    if (error.code === 11000) {
      console.error(" Duplicate key error — a user/company with this email/name might already exist.");
      console.error("   Key pattern:", error.keyPattern);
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
