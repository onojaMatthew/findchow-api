import { Router } from "express";
import { createPartialRefund } from "./refund.controller";

const router = Router();

router.post("/partial-refund", createPartialRefund);

export { router as RefundRoutes };