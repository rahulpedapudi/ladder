import { Router } from "express";
import { getCompanies, patchCompany, postCompany } from "./company.controller";

export const router = Router();

router.get("/", getCompanies);
router.post("/", postCompany);
router.patch("/:id", patchCompany);
