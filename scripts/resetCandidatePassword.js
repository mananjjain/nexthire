import dotenv from "dotenv";
import mongoose from "mongoose";
import { User } from "../models/user.model.js";
import { hashPassword } from "../utils/password.js";

dotenv.config();

const resetCandidatePassword = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const password = await hashPassword("Test@123");
  const user = await User.findOneAndUpdate(
    { email: "rohan.joshi@college.edu", role: "student" },
    { password },
    { new: true }
  );

  if (!user) throw new Error("Candidate account rohan.joshi@college.edu was not found");
  console.log("Candidate password reset successfully.");
  await mongoose.disconnect();
};

resetCandidatePassword().catch(async (error) => {
  console.error("Could not reset candidate password:", error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
});
