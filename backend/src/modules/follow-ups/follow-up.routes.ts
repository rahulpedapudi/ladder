import { Router } from "express";
import {
  deleteFollowUp,
  getFollowUp,
  getFollowUps,
  patchFollowUp,
  postFollowUp,
} from "./follow-up.controller";

export const router = Router();

router.get("/", getFollowUps);
router.get("/:id", getFollowUp);
router.post("/", postFollowUp);
router.patch("/:id", patchFollowUp);
router.delete("/:id", deleteFollowUp);
