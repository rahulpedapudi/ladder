import { type Request, type Response } from "express";
import {
  getAllApplications,
  insertApplication,
  updateApplication,
} from "./application.service";
import type {
  PatchApplicationBody,
  PatchApplicationParams,
  PostApplicationBody,
} from "./application.types";

export const getApplications = async (req: Request, res: Response) => {
  try {
    const applications = await getAllApplications();

    res.status(200).send({ success: true, data: applications });
  } catch (error) {
    console.log("Something Went Wrong... " + error);
    res
      .status(500)
      .send({ success: false, error: "Failed to fetch applications" });
  }
};

export const postApplication = async (
  req: Request<{}, {}, PostApplicationBody>,
  res: Response,
) => {
  try {
    const insertedId = await insertApplication(req.body);
    res
      .status(201)
      .send({ success: true, message: "Inserted", id: insertedId });
  } catch (e) {
    console.log("Something Went Wrong... " + e);
    res
      .status(500)
      .send({ success: false, error: "Failed to Insert application" });
  }
};

export const patchApplication = async (
  req: Request<PatchApplicationParams, {}, PatchApplicationBody>,
  res: Response,
) => {
  try {
    const { id } = req.params;

    const updated = await updateApplication(id, req.body);
    res
      .status(201)
      .send({ success: "true", message: "Updated", data: updated });
  } catch (e) {
    console.log("Something Went Wrong... " + e);
    res
      .status(500)
      .send({ success: false, error: "Failed to update application" });
  }
};
