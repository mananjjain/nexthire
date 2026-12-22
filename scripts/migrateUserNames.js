import dotenv from "dotenv";
import mongoose from "mongoose";
import { User } from "../models/user.model.js";

dotenv.config();

const migrateUserNames = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const users = await User.collection.find({ fullname: { $exists: true } }).toArray();
  let migrated = 0;
  let skipped = 0;

  for (const user of users) {
    const parts = String(user.fullname || "").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) {
      skipped += 1;
      continue;
    }

    await User.collection.updateOne(
      { _id: user._id },
      {
        $set: {
          firstName: parts[0],
          lastName: parts.slice(1).join(" ") || "-",
        },
        $unset: { fullname: "" },
      }
    );
    migrated += 1;
  }

  console.log(`User name migration complete: ${migrated} migrated, ${skipped} skipped.`);
  await mongoose.disconnect();
};

migrateUserNames().catch(async (error) => {
  console.error("User name migration failed:", error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
});
