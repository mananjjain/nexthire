import { Router } from "express";
import multer from "multer";
import { isAuthenticated } from "../utils/authMiddleware.js";
import { roleGuard } from "../utils/roleGuard.js";
import {
  createJob, deleteJob, getDashboard, getJob, getProfile, listApplications,
  listJobs, updateApplicationStatus, updateJob, updateProfile, uploadCompanyLogo,
  createInterview, listInterviews, updateInterview, generateGoogleMeet,
} from "../controllers/recruiter.controller.js";

const logoUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    cb(null, ["image/jpeg", "image/png", "image/webp", "image/svg+xml"].includes(file.mimetype));
  },
});

const router = Router();
router.use(isAuthenticated, roleGuard("recruiter"));

router.get("/dashboard", getDashboard);
router.get("/profile", getProfile);
router.put("/profile", updateProfile);
router.post("/upload-logo", logoUpload.single("logo"), uploadCompanyLogo);
router.get("/jobs", listJobs);
router.post("/jobs", createJob);
router.get("/jobs/:id", getJob);
router.put("/jobs/:id", updateJob);
router.delete("/jobs/:id", deleteJob);
router.get("/applications", listApplications);
router.patch("/applications/:id/status", updateApplicationStatus);
router.get("/interviews", listInterviews);
router.post("/interviews", createInterview);
router.post("/generate-google-meet", generateGoogleMeet);
router.patch("/interviews/:id", updateInterview);

export default router;