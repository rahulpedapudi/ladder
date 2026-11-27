import { Router } from "express";
import {
  deleteCompany,
  getCompanies,
  getCompany,
  patchCompany,
  postCompany,
} from "./company.controller";

export const router = Router();

router.get("/", getCompanies);
router.get("/:id", getCompany);
router.post("/", postCompany);
router.patch("/:id", patchCompany);
router.delete("/:id", deleteCompany);
