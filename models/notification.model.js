import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  type: { type: String, required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  read: { type: Boolean, default: false },
  relatedApplication: { type: mongoose.Schema.Types.ObjectId, ref: "Application" },
  relatedInterview: { type: mongoose.Schema.Types.ObjectId, ref: "Interview" },
}, { timestamps: true });

export const Notification = mongoose.model("Notification", notificationSchema);