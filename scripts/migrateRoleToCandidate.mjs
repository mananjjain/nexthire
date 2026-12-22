import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/project";

async function migrate() {
  console.log("========================================");
  console.log("  Migrating User Roles: 'student' -> 'candidate'");
  console.log("========================================");

  await mongoose.connect(MONGO_URI);
  const db = mongoose.connection.db;

  const result = await db.collection("users").updateMany(
    { role: "student" },
    { $set: { role: "candidate" } }
  );

  console.log(`Updated ${result.modifiedCount} user(s) to role 'candidate'.`);

  const users = await db.collection("users").find({}).toArray();
  console.log("\nCurrent users in database:");
  users.forEach((u) => {
    console.log(` • [${u.role.padEnd(10)}] ${u.email} (${u.firstName} ${u.lastName})`);
  });

  await mongoose.disconnect();
}

migrate().catch((err) => {
  console.error(err);
  process.exit(1);
});
