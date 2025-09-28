import express, { Router} from "express";
import { grantAccess, verifyUser } from "../../middleware/auth";
import { merchant_transactions, stripe_webhook, transaction_list } from "./transaction.controller";

export const transactionRouter = Router();

transactionRouter.get("/list", verifyUser, transaction_list);
transactionRouter.get("/merchant/list", verifyUser, merchant_transactions);
// transactionRouter.post("/payment/webhook",  express.raw({type: 'application/json'}), stripe_webhook);