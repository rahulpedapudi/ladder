import type { Request, Response } from "express";
import type { Multer } from "multer";
import { handleControllerError, HttpError } from "../../lib/errors";
import {
  getAllResumes,
  getResumeById,
  getResumeFile,
  insertResume,
  removeResume,
  updateResume,
} from "./resume.service";

export const getResumes = async (_req: Request, res: Response) => {
  try {
    const resumes = await getAllResumes();
    res.status(200).send({ success: true, data: resumes });
  } catch (error) {
    handleControllerError(res, error, "Failed to fetch resumes");
  }
};

export const getResume = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const resume = await getResumeById(req.params.id);
    res.status(200).send({ success: true, data: resume });
  } catch (error) {
    handleControllerError(res, error, "Failed to fetch resume");
  }
};

export const postResume = async (req: Request, res: Response) => {
  try {
    const file = req.file;
    if (!file) {
      throw new HttpError(400, "Attach a PDF file in the 'file' field");
    }
    const id = await insertResume(
      {
        buffer: file.buffer,
        originalName: file.originalname,
        size: file.size,
      },
      req.body,
    );
    res.status(201).send({ success: true, data: { id } });
  } catch (error) {
    handleControllerError(res, error, "Failed to upload resume");
  }
};

export const patchResume = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const resume = await updateResume(req.params.id, req.body);
    res.status(200).send({ success: true, data: resume });
  } catch (error) {
    handleControllerError(res, error, "Failed to update resume");
  }
};

export const deleteResume = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const id = await removeResume(req.params.id);
    res.status(200).send({ success: true, data: { id } });
  } catch (error) {
    handleControllerError(res, error, "Failed to delete resume");
  }
};

export const downloadResume = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const file = await getResumeFile(req.params.id);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `inline; filename="${file.fileName}"`);
    res.setHeader("Content-Length", String(file.sizeBytes));
    file.body.pipe(res);
  } catch (error) {
    handleControllerError(res, error, "Failed to download resume");
  }
};
