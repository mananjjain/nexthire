import dotenv from "dotenv";
import mongoose from "mongoose";
import { User } from "../models/user.model.js";
import { hashPassword } from "../utils/password.js";

dotenv.config();

const resetRecruiterPassword = async () => {
  await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/project");
  const password = await hashPassword("Test@123");
  const user = await User.findOneAndUpdate(
    { email: "arjun.recruiter@globaltech.com", role: "recruiter" },
    { password },
    { new: true }
  );

  if (!user) throw new Error("Recruiter account arjun.recruiter@globaltech.com was not found");
  console.log("Recruiter password reset successfully.");
  await mongoose.disconnect();
};

resetRecruiterPassword().catch(async (error) => {
  console.error("Could not reset recruiter password:", error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
});
