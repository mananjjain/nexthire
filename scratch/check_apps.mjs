import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/project");
const db = mongoose.connection.db;

const apps = await db.collection("applications").find({}).toArray();
console.log("Total applications:", apps.length);
for (const a of apps) {
  const user = await db.collection("users").findOne({ _id: a.applicant });
  const job = await db.collection("jobs").findOne({ _id: a.job });
  console.log(`App ID: ${a._id} | Applicant: ${user?.email || "Unknown (" + a.applicant + ")"} | Job: ${job?.title || "Unknown"} | Status: ${a.status}`);
}

const ints = await db.collection("interviews").find({}).toArray();
console.log("\nInterviews count:", ints.length);
for (const i of ints) {
  const user = await db.collection("users").findOne({ _id: i.candidate });
  console.log(`Interview: ${i._id} | Candidate: ${user?.email || i.candidate} | Status: ${i.status}`);
}

await mongoose.disconnect();
