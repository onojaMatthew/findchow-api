import { model, Schema } from "mongoose";

const voucherSchema = new Schema({
  amount: { type: Number },
  balance: { type: Number },
  code: { type: String },
  createdAt: { type: Date, Default: new Date() },
  expiryDate: { type: Date },
  userId: { type: Schema.Types.ObjectId, ref: "User" }
}, { timestamps: true });

export const Voucher = model("Voucher", voucherSchema);