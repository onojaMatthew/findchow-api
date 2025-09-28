import mongoose, { Schema } from "mongoose";

const serviceSchema = new Schema({
  service_name: { type: String },
  service_fee: { type: Number }
}, {
  timestamps: true
});

serviceSchema.index({ _id: 1, service_name: 1, service_fee: 1 });
export const ServiceCharge = mongoose.model("ServiceCharge", serviceSchema);