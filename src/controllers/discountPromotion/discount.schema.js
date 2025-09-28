import mongoose, { model, Schema } from "mongoose";

const discountSchema = new Schema({
  percentage: { type: Number },
  amount: { type: Number },
  discountType: { type: String, enum: ["percentage", "amount"] },
  city: { type: String },
  code: { type: String },
  name: { type: String },
  users: [{ type: String }],
  isGeneral: { type: Boolean, default: false },
  expiryDate: { type: Date },
  usage: { type: String, enum: ["single", "multiple"] }
}, { timestamps: true });

discountSchema.index({ _id: 1, city: 1, restaurant: 1 });
export const Discount = mongoose.model("Discount", discountSchema);

const deliveryFeeDiscountSchema = new Schema({
  name: { type: String },
  code: { type: String },
  expiryDate: { type: Date }
}, { timestamps: true });

export const DeliveryFeeDiscount = model("DeliveryFeeDiscount", deliveryFeeDiscountSchema);