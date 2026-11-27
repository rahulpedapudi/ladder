import { type Request, type Response } from "express";
import { handleControllerError } from "../../lib/errors";
import { getDashboardStats } from "./dashboard.service";

export const getStats = async (_req: Request, res: Response) => {
  try {
    const stats = await getDashboardStats();
    res.status(200).send({ success: true, data: stats });
  } catch (error) {
    handleControllerError(res, error, "Failed to fetch dashboard stats");
  }
};
