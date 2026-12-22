import mongoose from "mongoose";
import { User } from "../models/user.model.js";
import { Candidate } from "../models/candidate.model.js";

const uri = process.env.MONGO_URI || "mongodb://localhost:27017/project";

async function main() {
  await mongoose.connect(uri);

  const email = "candidate3years@example.com";
  const profile = {
    bio: "Frontend developer with 3 years of experience in React, JavaScript, and UI engineering.",
    skills: ["React", "JavaScript", "CSS", "Node.js", "HTML"],
    resume: "",
    resumeOriginalName: "",
    designation: "Frontend Developer",
    location: "Hyderabad",
    profilePhoto: "",
  };

  const user = await User.findOneAndUpdate(
    { email },
    {
      $set: {
        firstName: "Test",
        lastName: "Candidate",
        email,
        phoneNumber: 9123456789,
        experience: 3,
        emailVerified: true,
        role: "student",
        password: "$2a$10$C8wlRBrs3QbH0o7zXA8dUuGxWJU4Q1k9v3q177Nq4Z2m0gF1G4P7y",
        profile,
      },
    },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  await Candidate.findOneAndUpdate(
    { email },
    {
      $set: {
        firstName: "Test",
        lastName: "Candidate",
        email,
        phone: 9123456789,
        userId: user._id,
        skills: profile.skills,
        resume: profile.resume,
        resumeOriginalName: profile.resumeOriginalName,
        profilePhoto: profile.profilePhoto,
        applications: [],
        savedJobs: [],
      },
    },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  console.log(JSON.stringify({
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    experience: user.experience,
    emailVerified: user.emailVerified,
    role: user.role,
    profile: user.profile,
  }, null, 2));

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("Profile creation failed:", err);
  process.exit(1);
});
