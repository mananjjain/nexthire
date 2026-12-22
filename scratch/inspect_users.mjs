import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

try {
  const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/project";
  console.log("Connecting to:", uri);
  await mongoose.connect(uri);
  const db = mongoose.connection.db;

  const users = await db.collection("users").find({}).toArray();
  console.log("Total users found:", users.length);
  console.log("----------------------------------------------------------------------------------------------------------------");

  for (const u of users) {
    const cand = await db.collection("candidates").findOne({ $or: [{ userId: u._id }, { email: u.email }] });
    const rec = await db.collection("recruiters").findOne({ $or: [{ userId: u._id }, { email: u.email }] });
    console.log(`ID: ${u._id} | Role: ${(u.role || "none").padEnd(10)} | Candidate: ${String(!!cand).padEnd(5)} | Recruiter: ${String(!!rec).padEnd(5)} | Email: ${u.email} (${u.firstName} ${u.lastName})`);
  }

  await mongoose.disconnect();
} catch (e) {
  console.error("Error:", e);
}
