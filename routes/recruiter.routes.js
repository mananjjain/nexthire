import { Router } from "express";
import {
  getAllRecruiters, getRecruiterById, createRecruiter, updateRecruiter, deleteRecruiter,
} from "../controllers/recruiter.controller.js";

const router = Router();

router.route("/").get(getAllRecruiters).post(createRecruiter);
router.route("/:id").get(getRecruiterById).put(updateRecruiter).delete(deleteRecruiter);

export default router;
