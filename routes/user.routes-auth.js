import { Router } from "express";
import multer from "multer";
import { User } from "../models/user.model.js";
import { Candidate } from "../models/candidate.model.js";
import { Application } from "../models/application.model.js";
import { isAuthenticated } from "../utils/authMiddleware.js";
import { requireVerifiedEmail } from "../utils/verifiedEmailMiddleware.js";
import { roleGuard } from "../utils/roleGuard.js";
import { uploadToCloudinary } from "../utils/cloudinary.js";
import { Notification } from "../models/notification.model.js";
import { Interview } from "../models/interview.model.js";

const router = Router();

const sanitizeUser = (user) => {
  const userObj = user.toObject ? user.toObject() : user;
  delete userObj.password;
  return userObj;
};

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF and DOC/DOCX files are allowed"));
    }
  },
});
const profilePhotoUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    cb(null, ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype));
  },
});

router.get("/me/profile", isAuthenticated, requireVerifiedEmail, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .populate("profile.company", "name location website logo")
      .populate("applications", "job status createdAt");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const userObj = user.toObject();
    delete userObj.password;

    res.status(200).json({
      success: true,
      data: userObj,
    });
  } catch (err) {
    next(err);
  }
});

router.put("/me/profile", isAuthenticated, requireVerifiedEmail, async (req, res, next) => {
  try {
    const firstName = typeof req.body.firstName === "string" ? req.body.firstName.trim() : "";
    const lastName = typeof req.body.lastName === "string" ? req.body.lastName.trim() : "";
    const phoneNumber = Number(req.body.phoneNumber);
    const experience = Number(req.body.experience ?? 0);
    const profile = req.body.profile || {};

    if (!firstName || !lastName || !Number.isFinite(phoneNumber) || phoneNumber <= 0) {
      return res.status(400).json({ success: false, message: "First name, last name, and a valid phone number are required." });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      {
        firstName,
        lastName,
        phoneNumber,
        experience: Number.isFinite(experience) && experience >= 0 ? experience : 0,
        "profile.bio": typeof profile.bio === "string" ? profile.bio.trim() : "",
        "profile.skills": Array.isArray(profile.skills) ? profile.skills.filter((skill) => typeof skill === "string" && skill.trim()).map((skill) => skill.trim()) : [],
        "profile.profilePhoto": typeof profile.profilePhoto === "string" ? profile.profilePhoto.trim() : "",
      },
      { new: true, runValidators: true }
    )
      .populate("profile.company", "name location website logo")
      .populate("applications", "job status createdAt");

    if (!updatedUser) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    if (req.user.role === "candidate" || req.user.role === "student") {
      const candidate = await Candidate.findOne({ userId: req.user._id });
      if (candidate) {
        await Candidate.findByIdAndUpdate(
          candidate._id,
          {
            firstName,
            lastName,
            phone: phoneNumber,
            experience: Number.isFinite(experience) && experience >= 0 ? experience : 0,
            skills: Array.isArray(profile.skills) ? profile.skills.filter((skill) => typeof skill === "string" && skill.trim()).map((skill) => skill.trim()) : [],
            profilePhoto: typeof profile.profilePhoto === "string" ? profile.profilePhoto.trim() : "",
          },
          { new: true, runValidators: true }
        );
      }
    }

    res.status(200).json({ success: true, message: "Profile updated", data: sanitizeUser(updatedUser) });
  } catch (err) {
    next(err);
  }
});

router.post("/upload-profile-photo", isAuthenticated, requireVerifiedEmail, profilePhotoUpload.single("profilePhoto"), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: "Please select a JPG, PNG, or WEBP image under 2 MB." });
    const uploadResult = await uploadToCloudinary(req.file.buffer, "job-portal/profile-photos", req.file.originalname);
    const profilePhoto = uploadResult.secure_url;
    const updatedUser = await User.findByIdAndUpdate(req.user._id, { "profile.profilePhoto": profilePhoto }, { new: true, runValidators: true }).select("-password");
    if (req.user.role === "candidate" || req.user.role === "student") await Candidate.findOneAndUpdate({ userId: req.user._id }, { profilePhoto }, { new: true, runValidators: true });
    res.json({ success: true, message: "Profile photo updated", data: updatedUser });
  } catch (err) { next(err); }
});

router.post(
  "/upload-resume",
  isAuthenticated,
  requireVerifiedEmail,
  upload.single("resume"),
  async (req, res, next) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "No resume file uploaded",
        });
      }

      const uploadResult = await uploadToCloudinary(
        req.file.buffer,
        "job-portal/resumes",
        req.file.originalname
      );

      const resumeUrl = uploadResult.secure_url;
      const originalName = req.file.originalname;

      const updatedUser = await User.findByIdAndUpdate(
        req.user._id,
        {
          "profile.resume": resumeUrl,
          "profile.resumeOriginalName": originalName,
        },
        { new: true, runValidators: true }
      )
        .populate("profile.company", "name location")
        .populate("applications", "job status createdAt");

      if (req.user.role === "candidate" || req.user.role === "student") {
        await Candidate.findOneAndUpdate(
          { userId: req.user._id },
          {
            resume: resumeUrl,
            resumeOriginalName: originalName,
          },
          { new: true, runValidators: true }
        );
      }

      const userObj = updatedUser.toObject();
      delete userObj.password;

      res.status(200).json({
        success: true,
        message: "Resume uploaded successfully",
        data: {
          resume: resumeUrl,
          resumeOriginalName: originalName,
          user: userObj,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

router.get("/applications", isAuthenticated, requireVerifiedEmail, roleGuard("candidate", "student"), async (req, res, next) => {
  try {
    const applications = await Application.find({ applicant: req.user._id })
      .populate({
        path: "job",
        populate: {
          path: "company",
          select: "name location website logo",
        },
        select: "title salary location jobType experienceLevel",
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications,
    });
  } catch (err) {
    next(err);
  }
});

router.get("/interviews", isAuthenticated, requireVerifiedEmail, roleGuard("candidate", "student"), async (req, res, next) => {
  try {
    const interviews = await Interview.find({ candidate: req.user._id })
      .populate("job", "title location")
      .populate("recruiter", "firstName lastName email")
      .sort({ scheduledAt: 1 });

    res.status(200).json({
      success: true,
      count: interviews.length,
      data: interviews,
    });
  } catch (err) {
    next(err);
  }
});

router.patch("/interviews/:id/decline", isAuthenticated, requireVerifiedEmail, roleGuard("candidate", "student"), async (req, res, next) => {
  try {
    const declineReason = typeof req.body.declineReason === "string" ? req.body.declineReason.trim() : "";
    if (!declineReason) {
      return res.status(400).json({ success: false, message: "A reason is required to decline the interview." });
    }

    const interview = await Interview.findOne({ _id: req.params.id, candidate: req.user._id }).populate("job", "title");
    if (!interview) {
      return res.status(404).json({ success: false, message: "Interview not found." });
    }

    if (interview.status !== "scheduled") {
      return res.status(400).json({ success: false, message: "Only scheduled interviews can be declined." });
    }

    interview.status = "declined";
    interview.declineReason = declineReason;
    await interview.save();

    await Notification.create({
      user: interview.recruiter,
      type: "interview_declined",
      title: "Interview Declined",
      message: `Candidate ${req.user.firstName} ${req.user.lastName} declined the interview for ${interview.job?.title || "role"}. Reason: ${declineReason}`,
      relatedInterview: interview._id,
    });

    res.status(200).json({
      success: true,
      message: "Interview declined successfully.",
      data: interview,
    });
  } catch (err) {
    next(err);
  }
});

router.get("/notifications", isAuthenticated, requireVerifiedEmail, async (req, res, next) => {
  try {
    const notifications = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(30);
    res.json({ success: true, count: notifications.length, data: notifications });
  } catch (err) { next(err); }
});

export default router;
