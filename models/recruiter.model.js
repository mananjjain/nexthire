import mongoose from "mongoose";

const recruiterSchema = new mongoose.Schema(
    {
        firstName: {
            type: String,
            required: true,
        },
        lastName: {
            type: String,
            required: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
        },
        phone: {
            type: Number,
            required: true,
        },
        // Link to User account
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        // Company this recruiter belongs to
        company: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Company",
            required: true,
        },
        // Jobs posted by this recruiter
        postedJobs: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Job",
            }
        ],
        location: {
            type: String,
        },
        designation: {
            type: String,
        },
    },
    { timestamps: true }
);

export const Recruiter = mongoose.model("Recruiter", recruiterSchema);
