import type { Request, Response } from "express";
import { handleControllerError } from "../../lib/errors";
import { runAgentChat, type ChatRequest } from "./agent.service";

export const postAgentChat = async (req: Request, res: Response) => {
  try {
    const body = (req.body ?? {}) as ChatRequest;
    const result = await runAgentChat({
      message: typeof body.message === "string" ? body.message : "",
      history: Array.isArray(body.history) ? body.history : [],
    });
    res.status(200).send({ success: true, data: result });
  } catch (error) {
    handleControllerError(res, error, "The assistant request failed");
  }
};
