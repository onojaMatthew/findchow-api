import { Router } from "express";
import { contactFormValidation, contactParamsValidation } from "./contact.validation";
import { contact, contacts, createContact, updateStatus } from "./contact.controller";

const router = Router();

router.post("/", contactFormValidation, createContact);
router.get("/list", contacts);
router.put("/update", contactParamsValidation, updateStatus);
router.get("/", contactParamsValidation, contact);

export { router as ContactRouter };