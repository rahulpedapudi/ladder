import { Router } from "express";
import {
  getApplications,
  patchApplication,
  postApplication,
} from "./application.controller";

export const router = Router();

router.get("/", getApplications);
router.post("/", postApplication);
router.patch("/:id", patchApplication);
