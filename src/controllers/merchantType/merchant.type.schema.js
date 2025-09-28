import mongoose, { Schema } from "mongoose";

const merchantTypeSchema = new Schema({
  name: { type: String },
  image_url: { type: String },
}, { timestamps: true });

merchantTypeSchema.index({ _id: 1, name: 1 });
export const MerchantType = mongoose.model("MerchantType", merchantTypeSchema);