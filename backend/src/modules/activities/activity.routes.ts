import { Router } from "express";
import {
  deleteActivity,
  getActivities,
  getActivity,
  patchActivity,
  postActivity,
} from "./activity.controller";

export const router = Router();

router.get("/", getActivities);
router.get("/:id", getActivity);
router.post("/", postActivity);
router.patch("/:id", patchActivity);
router.delete("/:id", deleteActivity);
