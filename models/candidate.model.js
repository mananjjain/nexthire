import mongoose from "mongoose";

const candidateSchema = new mongoose.Schema(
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
        skills: [
            {
                type: String,
            }
        ],
        experience: {
            type: Number,
            default: 0,
        },
        education: {
            type: String,
        },
        resume: {
            type: String, // URL/path to resume file
        },
        resumeOriginalName: {
            type: String,
        },
        // Jobs this candidate has applied to (via Applications)
        applications: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Application",
            }
        ],
        // Jobs saved/bookmarked by this candidate
        savedJobs: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Job",
            }
        ],
        status: {
            type: String,
            enum: ["active", "hired", "pending"],
            default: "active",
        },
        profilePhoto: {
            type: String,
            default: "",
        },
    },
    { timestamps: true }
);

export const Candidate = mongoose.model("Candidate", candidateSchema);
