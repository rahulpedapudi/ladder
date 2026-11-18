import { type Request, type Response } from "express";
import {
  getAllCompanies,
  insertCompany,
  updateCompany,
} from "./company.service";
import type { PatchCompanyBody, PostCompanyBody } from "./company.types";

export const getCompanies = async (req: Request, res: Response) => {
  try {
    const companies = await getAllCompanies();
    res.status(200).send({ success: true, data: companies });
  } catch (e) {
    console.log("Something Went Wrong.." + e);
  }
};

export const postCompany = async (
  req: Request<{}, {}, PostCompanyBody>,
  res: Response,
) => {
  try {
    const { name, website, industry, location } = req.body;
    const id = await insertCompany(name, website, industry, location);

    res.status(201).send({ success: true, message: "Inserted", id: id });
  } catch (e) {
    console.log("Something Went Wrong... " + e);
  }
};

export const patchCompany = async (
  req: Request<{ id: string }, {}, PatchCompanyBody>,
  res: Response,
) => {
  try {
    const { id } = req.params;

    const body: PatchCompanyBody = req.body;
    const updatedID = await updateCompany(id, body);

    res.status(201).send({ success: true, message: "Updated", id: updatedID });
  } catch (e) {
    console.log("Something Went Wrong... " + e);
  }
};
