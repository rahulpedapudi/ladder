import { type Request, type Response } from "express";
import { handleControllerError } from "../../lib/errors";
import {
  getAllFollowUps,
  getFollowUpById,
  insertFollowUp,
  parseFollowUpQuery,
  removeFollowUp,
  updateFollowUp,
} from "./follow-up.service";

export const getFollowUps = async (req: Request, res: Response) => {
  try {
    const followUps = await getAllFollowUps(
      parseFollowUpQuery(req.query as Record<string, unknown>),
    );
    res.status(200).send({ success: true, data: followUps });
  } catch (error) {
    handleControllerError(res, error, "Failed to fetch follow-ups");
  }
};

export const getFollowUp = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const followUp = await getFollowUpById(req.params.id);
    res.status(200).send({ success: true, data: followUp });
  } catch (error) {
    handleControllerError(res, error, "Failed to fetch follow-up");
  }
};

export const postFollowUp = async (req: Request, res: Response) => {
  try {
    const id = await insertFollowUp(req.body);
    res.status(201).send({ success: true, data: { id } });
  } catch (error) {
    handleControllerError(res, error, "Failed to insert follow-up");
  }
};

export const patchFollowUp = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const updated = await updateFollowUp(req.params.id, req.body);
    res.status(200).send({ success: true, data: updated });
  } catch (error) {
    handleControllerError(res, error, "Failed to update follow-up");
  }
};

export const deleteFollowUp = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const id = await removeFollowUp(req.params.id);
    res.status(200).send({ success: true, data: { id } });
  } catch (error) {
    handleControllerError(res, error, "Failed to delete follow-up");
  }
};
