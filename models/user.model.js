import mongoose from "mongoose"

const userSchema = new mongoose.Schema({
    firstName : {
        type: String,
        required: true
    },
    lastName : {
        type: String,
        required: true
    },
    email : {
        type: String,
        unique: true,
        required: true,
    },
    emailVerified: {
        type: Boolean,
        default: false,
    },
    phoneNumber : {
        type: Number,
        required: true
    },
    experience : {
        type: Number,
        default: 0,
        min: 0,
    },
    password : {
        type: String,
        required: true
    },
    role : {
        type: String,
        enum: ['candidate', 'recruiter', 'admin', 'student'],
        default: 'candidate',
        required: true,
    },
    profile : {
        bio: {type: String},
        skills: [{type: String}],
        resume: {type: String},
        resumeOriginalName: {type: String},
        company: {type: mongoose.Schema.Types.ObjectId, ref: 'Company'},
        profilePhoto: {
            type: String,
            default: "",
        },
            designation: {type: String},
            location: {type: String},
    },
    applications: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Application',
        }
    ],
}, { timestamps: true})

export const User = mongoose.model('User', userSchema)
