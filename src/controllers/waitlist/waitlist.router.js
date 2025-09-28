import { Router } from "express";
import { createWaitlist, getlist } from "./waitlist.controller";

export const waitlistRoutes = Router();

waitlistRoutes.post("/create", createWaitlist);
waitlistRoutes.get("/list", getlist);