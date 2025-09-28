import { Schema, model} from "mongoose";

const contactSchema = new Schema({
  full_name: { type: String },
  email: { type: String },
  phone: { type: String },
  business_category: { type: Schema.Types.ObjectId, ref: "MerchantType" },
  business_name: { type: String },
  city: { type: String },
}, { timestamps: true });


contactSchema.index({ _id: 1, full_name: 1, email: 1, business_name: 1 });
export const Contact = model("Contact", contactSchema);