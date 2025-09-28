import { Router } from "express";
import { createReferral } from "./referral.controller";

const router = Router();

router.get("/", createReferral);

export { router as ReferralRoutes };