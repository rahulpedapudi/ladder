import { type Request, type Response } from "express";
import { handleControllerError } from "../../lib/errors";
import {
  getAllCompanies,
  getCompanyById,
  insertCompany,
  parseCompanyQuery,
  removeCompany,
  updateCompany,
} from "./company.service";

export const getCompanies = async (req: Request, res: Response) => {
  try {
    const { data, meta } = await getAllCompanies(
      parseCompanyQuery(req.query as Record<string, unknown>),
    );
    res.status(200).send({ success: true, data, meta });
  } catch (error) {
    handleControllerError(res, error, "Failed to fetch companies");
  }
};

export const getCompany = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const company = await getCompanyById(req.params.id);
    res.status(200).send({ success: true, data: company });
  } catch (error) {
    handleControllerError(res, error, "Failed to fetch company");
  }
};

export const postCompany = async (req: Request, res: Response) => {
  try {
    const id = await insertCompany(req.body);
    res.status(201).send({ success: true, data: { id } });
  } catch (error) {
    handleControllerError(res, error, "Failed to insert company");
  }
};

export const patchCompany = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const updated = await updateCompany(req.params.id, req.body);
    res.status(200).send({ success: true, data: updated });
  } catch (error) {
    handleControllerError(res, error, "Failed to update company");
  }
};

export const deleteCompany = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const id = await removeCompany(req.params.id);
    res.status(200).send({ success: true, data: { id } });
  } catch (error) {
    handleControllerError(res, error, "Failed to delete company");
  }
};
