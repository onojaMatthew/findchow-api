import { Router } from "express";
import { create_validator, detail_validator, list_validator, search_validator } from "./contact.validation";
import { contact_details, contact_list, contact_search, create_contact } from "./contact.controller";
import { verifyUser } from "../../middleware/auth";

const contactRouter = Router();

contactRouter.post("/create", create_validator, create_contact);
contactRouter.get("/list",  verifyUser, list_validator, contact_list);
contactRouter.get("/details", verifyUser, detail_validator, contact_details);
contactRouter.get("/search", verifyUser, search_validator, contact_search);

export { contactRouter };