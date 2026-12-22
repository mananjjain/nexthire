import { Router } from "express";
import {
  getAllJobs, getJobById, createJob, updateJob, deleteJob,
} from "../controllers/job.controller.js";

const router = Router();

router.route("/").get(getAllJobs).post(createJob);
router.route("/:id").get(getJobById).put(updateJob).delete(deleteJob);

export default router;
