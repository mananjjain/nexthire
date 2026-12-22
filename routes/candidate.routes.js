import { Router } from "express";
import {
  getAllCandidates, getCandidateById, createCandidate, updateCandidate, deleteCandidate,
} from "../controllers/candidate.controller.js";

const router = Router();

router.route("/").get(getAllCandidates).post(createCandidate);
router.route("/:id").get(getCandidateById).put(updateCandidate).delete(deleteCandidate);

export default router;
