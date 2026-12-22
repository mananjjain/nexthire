import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/project");
const db = mongoose.connection.db;

const cands = await db.collection("candidates").find({}).toArray();
console.log("CANDIDATES (" + cands.length + "):");
cands.forEach(c => console.log(`- ${c.email} | ${c.firstName} ${c.lastName} | userId: ${c.userId}`));

const recs = await db.collection("recruiters").find({}).toArray();
console.log("\nRECRUITERS (" + recs.length + "):");
recs.forEach(r => console.log(`- ${r.email} | ${r.firstName} ${r.lastName} | userId: ${r.userId}`));

const demoJobs = await db.collection("jobs").find({ created_by: new mongoose.Types.ObjectId("6aae2e20a37cbeb618a6b3dc") }).toArray();
console.log("\nJobs created by demo.recruiter3:", demoJobs.length);
if (demoJobs.length > 0) {
  console.log("First job title:", demoJobs[0].title);
  console.log("Recruiter Arjun ID:", recs[0].userId);
}

const users = await db.collection("users").find({}).toArray();
console.log("\nUSERS (" + users.length + "):");
users.forEach(u => console.log(`- ${u.email} | ${u.firstName} ${u.lastName} | role: ${u.role} | id: ${u._id}`));

await mongoose.disconnect();


