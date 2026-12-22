import mongoose from "mongoose";

const interviewSchema = new mongoose.Schema({
  application: { type: mongoose.Schema.Types.ObjectId, ref: "Application", required: true },
  recruiter: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  candidate: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  job: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true },
  scheduledAt: { type: Date, required: true },
  type: { type: String, enum: ["online", "offline"], required: true },
  meetingLink: { type: String, default: "" },
  location: { type: String, default: "" },
  interviewer: { type: String, default: "" },
  notes: { type: String, default: "" },
  status: { type: String, enum: ["scheduled", "completed", "cancelled", "declined"], default: "scheduled" },
  declineReason: { type: String, default: "" },
}, { timestamps: true });

export const Interview = mongoose.model("Interview", interviewSchema);