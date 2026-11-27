import { Router } from "express";
import { getStats } from "./dashboard.controller";

export const router = Router();

router.get("/", getStats);
router.get("/stats", getStats);
