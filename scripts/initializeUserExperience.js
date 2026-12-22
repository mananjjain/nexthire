import dotenv from "dotenv";
import mongoose from "mongoose";
import { User } from "../models/user.model.js";

dotenv.config();

const initializeUserExperience = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const result = await User.updateMany(
    { experience: { $exists: false } },
    { $set: { experience: 0 } }
  );
  console.log(`Users initialized: ${result.modifiedCount}`);
  await mongoose.disconnect();
};

initializeUserExperience().catch(async (error) => {
  console.error("Could not initialize user experience:", error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
});
