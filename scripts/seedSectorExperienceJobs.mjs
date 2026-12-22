import mongoose from "mongoose";
import dotenv from "dotenv";

import { User } from "../models/user.model.js";
import { Company } from "../models/company.model.js";
import { Job } from "../models/job.model.js";

dotenv.config();

const uri = process.env.MONGO_URI || "mongodb://localhost:27017/project";
const recruiterEmail = "demo.recruiter3@example.com";

const sectors = [
  { name: "Frontend Development", title: "Frontend Developer", category: "Software", skills: ["React", "JavaScript", "CSS"] },
  { name: "Backend Development", title: "Backend Developer", category: "Software", skills: ["Node.js", "Express", "MongoDB"] },
  { name: "Data Science", title: "Data Analyst", category: "Analytics", skills: ["Python", "SQL", "Power BI"] },
  { name: "Mobile Development", title: "Mobile Developer", category: "Software", skills: ["React Native", "Android", "REST APIs"] },
  { name: "DevOps and Cloud", title: "DevOps Engineer", category: "MNC", skills: ["Docker", "AWS", "CI/CD"] },
  { name: "UI/UX Design", title: "UI/UX Designer", category: "Startup", skills: ["Figma", "Wireframing", "Prototyping"] },
  { name: "Product Management", title: "Product Associate", category: "MNC", skills: ["Product Strategy", "Agile", "Analytics"] },
  { name: "Digital Marketing", title: "Digital Marketing Specialist", category: "Marketing", skills: ["SEO", "Content Marketing", "Google Analytics"] },
];

const experienceLevels = [0, 1, 2, 3, 4, 5];

async function main() {
  await mongoose.connect(uri);

  const recruiter = await User.findOne({ email: recruiterEmail, role: "recruiter" });
  if (!recruiter) throw new Error(`Recruiter ${recruiterEmail} was not found.`);

  let company = recruiter.profile?.company
    ? await Company.findById(recruiter.profile.company)
    : null;

  if (!company) {
    company = await Company.findOne({ userId: recruiter._id });
  }

  if (!company) throw new Error("No company is linked to the demo recruiter.");

  const createdJobs = [];
  for (const sector of sectors) {
    for (const experienceLevel of experienceLevels) {
      const title = `${sector.title} - ${experienceLevel} Year${experienceLevel === 1 ? "" : "s"} Experience`;
      const job = await Job.findOneAndUpdate(
        { title, created_by: recruiter._id },
        {
          $set: {
            description: `${title} opportunity in ${sector.name} at ${company.name}. Build practical skills and contribute to real-world projects.`,
            requirements: [
              `${experienceLevel} years of experience in ${sector.name}.`,
              ...sector.skills.map((skill) => `${skill} knowledge required.`),
            ],
            salary: 500000 + experienceLevel * 200000,
            experienceLevel,
            location: company.location || "India",
            jobType: "Full-time",
            workMode: experienceLevel % 2 === 0 ? "Remote" : "On-site",
            category: sector.category,
            position: 1,
            company: company._id,
            created_by: recruiter._id,
          },
          $setOnInsert: { applications: [] },
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      createdJobs.push(job);
    }
  }

  console.log(`Created or updated ${createdJobs.length} sector/experience jobs.`);
  console.log(`Company: ${company.name}`);
  console.log(`Experience levels: ${experienceLevels.join(", ")} years`);
  console.log(`Sectors: ${sectors.map((sector) => sector.name).join(", ")}`);

  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error("Failed to seed sector experience jobs:", error.message);
  await mongoose.disconnect();
  process.exit(1);
});
