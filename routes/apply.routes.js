import { Router } from "express";
import { Application } from "../models/application.model.js";
import { User } from "../models/user.model.js";
import { Candidate } from "../models/candidate.model.js";
import { Job } from "../models/job.model.js";
import { isAuthenticated } from "../utils/authMiddleware.js";
import { requireVerifiedEmail } from "../utils/verifiedEmailMiddleware.js";
import { roleGuard } from "../utils/roleGuard.js";
import { Notification } from "../models/notification.model.js";

const router = Router();

router.post("/:jobId", isAuthenticated, requireVerifiedEmail, roleGuard("candidate", "student"), async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const userId = req.user._id;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    const existingApplication = await Application.findOne({
      job: jobId,
      applicant: userId,
    });

    if (existingApplication) {
      return res.status(409).json({
        success: false,
        message: "You have already applied for this job",
      });
    }

    const application = await Application.create({
      job: jobId,
      applicant: userId,
      status: "pending",
    });

    await User.findByIdAndUpdate(
      userId,
      { $push: { applications: application._id } },
      { new: true }
    );

    await Candidate.findOneAndUpdate(
      { userId },
      { $push: { applications: application._id } },
      { new: true }
    );

    await Job.findByIdAndUpdate(
      jobId,
      { $push: { applications: application._id } },
      { new: true }
    );

    await Notification.create({
      user: job.created_by,
      type: "new_application",
      title: "New job application",
      message: `${req.user.firstName} ${req.user.lastName} applied for ${job.title}.`,
      relatedApplication: application._id,
    });

    const populated = await Application.findById(application._id)
      .populate("job", "title salary location company")
      .populate("applicant", "firstName lastName email phoneNumber role");

    res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      data: populated,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already applied for this job",
      });
    }
    next(err);
  }
});

export default router;
