import { Router } from "express";
import {
  deleteApplication,
  getApplication,
  getApplications,
  patchApplication,
  postApplication,
} from "./application.controller";

export const router = Router();

router.get("/", getApplications);
router.get("/:id", getApplication);
router.post("/", postApplication);
router.patch("/:id", patchApplication);
router.delete("/:id", deleteApplication);
