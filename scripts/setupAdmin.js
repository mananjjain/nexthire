import dotenv from "dotenv";
import mongoose from "mongoose";
import { User } from "../models/user.model.js";
import { hashPassword } from "../utils/password.js";

dotenv.config();

const setupAdmin = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const email = process.env.ADMIN_EMAIL || "admin";
  const password = process.env.ADMIN_PASSWORD || "admin";
  const hashedPassword = await hashPassword(password);

  await User.findOneAndUpdate(
    { email },
    {
      firstName: "Admin",
      lastName: "User",
      email,
      phoneNumber: 0,
      experience: 0,
      password: hashedPassword,
      role: "admin",
      emailVerified: true,
      profile: {
        bio: "System administrator",
        skills: [],
        designation: "Administrator",
        location: "",
        profilePhoto: "",
      },
      applications: [],
    },
    { upsert: true, new: true, runValidators: true }
  );

  console.log(`Admin account ready: ${email}`);
  await mongoose.disconnect();
};

setupAdmin().catch(async (error) => {
  console.error("Could not create admin account:", error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
});