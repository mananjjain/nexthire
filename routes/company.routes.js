import { Router } from "express";
import {
  getAllCompanies, getCompanyById, createCompany, updateCompany, deleteCompany,
} from "../controllers/company.controller.js";

const router = Router();

router.route("/").get(getAllCompanies).post(createCompany);
router.route("/:id").get(getCompanyById).put(updateCompany).delete(deleteCompany);

export default router;
