import { Schema, model } from "mongoose";

const deliveryAddressSchema = new Schema({
  address: { type: String },
  lat: { type: Number },
  long: { type: Number },
  user: { type: Schema.Types.ObjectId, ref: "User"}
}, { timestamps: true });

deliveryAddressSchema.index({ _id: 1, address: 1, user: 1 });
export const DeliveryAddress = model("DeliveryAddress", deliveryAddressSchema);