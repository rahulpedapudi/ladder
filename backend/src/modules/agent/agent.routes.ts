import { Router } from "express";
import { postAgentChat } from "./agent.controller";

export const router = Router();

router.post("/chat", postAgentChat);
