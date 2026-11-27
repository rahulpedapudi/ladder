import { type Request, type Response } from "express";
import { handleControllerError } from "../../lib/errors";
import {
  getAllApplications,
  getApplicationById,
  insertApplication,
  parseApplicationQuery,
  removeApplication,
  updateApplication,
} from "./application.service";

export const getApplications = async (req: Request, res: Response) => {
  try {
    const { data, meta } = await getAllApplications(
      parseApplicationQuery(req.query as Record<string, unknown>),
    );
    res.status(200).send({ success: true, data, meta });
  } catch (error) {
    handleControllerError(res, error, "Failed to fetch applications");
  }
};

export const getApplication = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const application = await getApplicationById(req.params.id);
    res.status(200).send({ success: true, data: application });
  } catch (error) {
    handleControllerError(res, error, "Failed to fetch application");
  }
};

export const postApplication = async (req: Request, res: Response) => {
  try {
    const id = await insertApplication(req.body);
    res.status(201).send({ success: true, data: { id } });
  } catch (error) {
    handleControllerError(res, error, "Failed to insert application");
  }
};

export const patchApplication = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const updated = await updateApplication(req.params.id, req.body);
    res.status(200).send({ success: true, data: updated });
  } catch (error) {
    handleControllerError(res, error, "Failed to update application");
  }
};

export const deleteApplication = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const id = await removeApplication(req.params.id);
    res.status(200).send({ success: true, data: { id } });
  } catch (error) {
    handleControllerError(res, error, "Failed to delete application");
  }
};
