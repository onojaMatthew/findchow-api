import { model, Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";

const remittanceSchema = new Schema({
  amount: { type: Number },
  status: { type: String, enum: [ "closed", "open"], default: "open" },
  account_name: { type: String },
  account_number: { type: String },
  bank_name: { type: String },
  merchant: { type: Schema.Types.ObjectId, ref: "Merchant" },
  transactions: [{ type: Schema.Types.ObjectId, ref: "Transaction" }],
  stripe_account_id: { type: String },
  reference_code: { type: String },
}, {
  timestamps: true,
  toJSON: {
    transform(doc, ret) {
      delete ret.__v;
    },
  }
});

remittanceSchema.index({ _id: 1, amount: 1, bank_name: 1, status: 1, reference_code: 1, merchant: 1 });
remittanceSchema.plugin(mongoosePaginate);
export const Remittance = model("Remittance", remittanceSchema);