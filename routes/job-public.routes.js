import { Router } from "express";
import { Job } from "../models/job.model.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const jobs = await Job.find()
      .populate("company", "name location website logo");

    res.status(200).json({
      success: true,
      count: jobs.length,
      data: jobs,
    });
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate("company", "name location website logo description")
      .populate("created_by", "firstName lastName email role");

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    res.status(200).json({
      success: true,
      data: job,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
