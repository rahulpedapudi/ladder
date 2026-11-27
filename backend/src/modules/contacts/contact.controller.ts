import { type Request, type Response } from "express";
import { handleControllerError } from "../../lib/errors";
import {
  getAllContacts,
  getContactById,
  insertContact,
  parseContactQuery,
  removeContact,
  updateContact,
} from "./contact.service";

export const getContacts = async (req: Request, res: Response) => {
  try {
    const contacts = await getAllContacts(
      parseContactQuery(req.query as Record<string, unknown>),
    );
    res.status(200).send({ success: true, data: contacts });
  } catch (error) {
    handleControllerError(res, error, "Failed to fetch contacts");
  }
};

export const getContact = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const contact = await getContactById(req.params.id);
    res.status(200).send({ success: true, data: contact });
  } catch (error) {
    handleControllerError(res, error, "Failed to fetch contact");
  }
};

export const postContact = async (req: Request, res: Response) => {
  try {
    const id = await insertContact(req.body);
    res.status(201).send({ success: true, data: { id } });
  } catch (error) {
    handleControllerError(res, error, "Failed to insert contact");
  }
};

export const patchContact = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const updated = await updateContact(req.params.id, req.body);
    res.status(200).send({ success: true, data: updated });
  } catch (error) {
    handleControllerError(res, error, "Failed to update contact");
  }
};

export const deleteContact = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  try {
    const id = await removeContact(req.params.id);
    res.status(200).send({ success: true, data: { id } });
  } catch (error) {
    handleControllerError(res, error, "Failed to delete contact");
  }
};
