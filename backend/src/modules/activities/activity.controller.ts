import { type Request, type Response } from "express";
import { handleControllerError } from "../../lib/errors";
import {
  getAllActivities,
  getActivityById,
  insertActivity,
  parseActivityQuery,
  removeActivity,
  updateActivity,
} from "./activity.service";

export const getActivities = async (req: Request, res: Response) => {
  try {
    const activities = await getAllActivities(
      parseActivityQuery(req.query as Record<string, unknown>),
    );
    res.status(200).send({ success: true, data: activities });
  } catch (error) {
    handleControllerError(res, error, "Failed to fetch activities");
  }
};

export const getActivity = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const activity = await getActivityById(req.params.id);
    res.status(200).send({ success: true, data: activity });
  } catch (error) {
    handleControllerError(res, error, "Failed to fetch activity");
  }
};

export const postActivity = async (req: Request, res: Response) => {
  try {
    const id = await insertActivity(req.body);
    res.status(201).send({ success: true, data: { id } });
  } catch (error) {
    handleControllerError(res, error, "Failed to insert activity");
  }
};

export const patchActivity = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const updated = await updateActivity(req.params.id, req.body);
    res.status(200).send({ success: true, data: updated });
  } catch (error) {
    handleControllerError(res, error, "Failed to update activity");
  }
};

export const deleteActivity = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const id = await removeActivity(req.params.id);
    res.status(200).send({ success: true, data: { id } });
  } catch (error) {
    handleControllerError(res, error, "Failed to delete activity");
  }
};
