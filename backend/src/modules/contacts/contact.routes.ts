import { Router } from "express";
import {
  deleteContact,
  getContact,
  getContacts,
  patchContact,
  postContact,
} from "./contact.controller";

export const router = Router();

router.get("/", getContacts);
router.get("/:id", getContact);
router.post("/", postContact);
router.patch("/:id", patchContact);
router.delete("/:id", deleteContact);
