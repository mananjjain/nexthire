import dotenv from "dotenv";
import mongoose from "mongoose";
import { User } from "../models/user.model.js";
import { hashPassword } from "../utils/password.js";
import connectDB from "../utils/db.js";

dotenv.config();

const BCRYPT_PREFIXES = ["$2a$", "$2b$", "$2y$"];

const isAlreadyHashed = (password) => {
  return password && BCRYPT_PREFIXES.some((prefix) => password.startsWith(prefix));
};

const hashExistingPasswords = async () => {
  try {
    await connectDB();
    console.log("Connected to MongoDB");

    const users = await User.find({});
    console.log(`Found ${users.length} total users`);

    let updatedCount = 0;
    let skippedCount = 0;
    let errorCount = 0;

    for (const user of users) {
      try {
        if (isAlreadyHashed(user.password)) {
          console.log(`  Skipping ${user.email}: password already hashed`);
          skippedCount++;
          continue;
        }

        console.log(`  Hashing password for: ${user.email}`);
        const hashed = await hashPassword(user.password);
        user.password = hashed;
        await user.save();
        updatedCount++;
      } catch (err) {
        console.error(`  Error updating user ${user.email}:`, err.message);
        errorCount++;
      }
    }

    console.log("");
    console.log("========================================");
    console.log("Hash Existing Passwords — Summary");
    console.log("========================================");
    console.log(`  Total users:    ${users.length}`);
    console.log(`  Updated:        ${updatedCount}`);
    console.log(`  Already hashed: ${skippedCount}`);
    console.log(`  Errors:         ${errorCount}`);
    console.log("========================================");

    process.exit(0);
  } catch (err) {
    console.error("Fatal error:", err);
    process.exit(1);
  }
};

hashExistingPasswords();
