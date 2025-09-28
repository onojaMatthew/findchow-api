import { Schema, model } from "mongoose";

const refundSchema = new Schema({
  id: { type: String },
  object: { type: String },
  amount: { type: Number },
  balance_transaction: { type: String },
  charge: { type: String},
  currency: { type: String},
  payment_intent: { type: String },
  status: { type: String },
}, { timestamps: true });

refundSchema.index({ amount: 1, charge: 1, payment_intent: 1, status: 1, _id: 1 })
export const Refund = model("Refund", refundSchema);