import { model, Document, Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";

const transactionSchema = new Schema({
  amount: { type: Number },
  order_id: { type: Schema.Types.ObjectId, ref: "Order" },
  customer: { type: Schema.Types.ObjectId, ref: "User" },
  remittance_status: { type: String, enum: [ "closed", "open" ], default: "open" },
  status: { type: String, enum: [ "closed", "open" ], default: "open" },
  merchant: { type: Schema.Types.ObjectId, ref: "Merchant" },
  order_reference: { type: String },
}, { timestamps: true });

transactionSchema.index({ amount: 1, order_id: 1, merchant: 1, customer: 1, order_reference: 1, remittance_status: 1, status: 1 });
transactionSchema.plugin(mongoosePaginate);

transactionSchema.plugin(mongoosePaginate);
export const Transaction = model("Transaction", transactionSchema);