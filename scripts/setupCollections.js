import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

import { User } from "../models/user.model.js";
import { Company } from "../models/company.model.js";
import { Job } from "../models/job.model.js";
import { Application } from "../models/application.model.js";
import { Recruiter } from "../models/recruiter.model.js";
import { Candidate } from "../models/candidate.model.js";

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/project";

const models = [
  { name: "User",      model: User,      collection: "users" },
  { name: "Company",   model: Company,   collection: "companies" },
  { name: "Job",       model: Job,       collection: "jobs" },
  { name: "Application", model: Application, collection: "applications" },
  { name: "Recruiter", model: Recruiter, collection: "recruiters" },
  { name: "Candidate", model: Candidate, collection: "candidates" },
];

async function setupCollections() {
  console.log("========================================");
  console.log("  MongoDB Collection Setup");
  console.log("========================================");
  console.log(`Target URI : ${MONGO_URI}`);
  console.log("");

  try {
    console.log("[1/4] Connecting to MongoDB...");
    await mongoose.connect(MONGO_URI);
    console.log("  Connected successfully to:", mongoose.connection.name);
    console.log("");

    for (let i = 0; i < models.length; i++) {
      const item = models[i];
      const step = `${i + 2}/${models.length + 1}`;

      console.log(`[${step}] Setting up collection: ${item.collection}`);

      try {
        await item.model.createCollection();
        console.log(`  Collection '${item.collection}' created / already exists`);
      } catch (err) {
        if (err.code === 48 || err.message.includes("already exists")) {
          console.log(`        Collection '${item.collection}' already exists — skipping`);
        } else {
          console.error(`   Error creating '${item.collection}':`, err.message);
          throw err;
        }
      }

      try {
        await item.model.init();
        console.log(`       Indexes for '${item.collection}' built / verified`);
      } catch (err) {
        console.error(`       Error building indexes for '${item.collection}':`, err.message);
        throw err;
      }

      console.log("");
    }

    console.log("========================================");
    console.log("   All collections set up successfully!");
    console.log("========================================");
    console.log("");
    console.log(" Database: " + mongoose.connection.name);
    console.log(" Collections:");
    for (const item of models) {
      console.log(`   • ${item.collection}  (model: ${item.name})`);
    }
    console.log("");
    console.log("👉 You can now open MongoDB Compass and view the database.");
    console.log("");

  } catch (error) {
    console.error("");
    console.error("========================================");
    console.error("   Setup failed");
    console.error("========================================");
    if (error.message.includes("ECONNREFUSED") || error.message.includes("connect")) {
      console.error("");
      console.error(" Possible cause: MongoDB is not running on localhost:27017");
      console.error("   Please start MongoDB (or MongoDB Compass connection) and try again.");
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

setupCollections();
