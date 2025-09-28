import { Schema, model } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";

const deliverySchema = new Schema({
  pickups: [
    {
      package_name: { type: String },
      package_description: { type: String },
      package_image: { type: String },
    }
  ],
  dropoff: {
    receiver_address: { type: String },
    receiver_first_name: { type: String },
    receiver_last_name: { type: String },
    receiver_phone: { type: String },
    receiver_email: { type: String },
  },
  sender: {
    sender_address: { type: String },
    sender_first_name: { type: String },
    sender_last_name: { type: String },
    sender_phone: { type: String },
    sender_email: { type: String },
    company: { type: String },
  },
  order_id: { type: Schema.Types.ObjectId, ref: "Order" },
  delivery_id: { type: String },
  status: { type: String },
}, { timestamps: true });

deliverySchema.plugin(mongoosePaginate);
export const Delivery = model("Delivery", deliverySchema);

const tokenSchema = new Schema({
  access_token: { type: String },
  token_type: {type: String, default: "Bearer" },
  expires_in: {type: Number },
  scope: { type: String, default: "api" },
  created_at: { type: Number }
}, { timestamps: true });

export const StuartToken = model("StuartToken", tokenSchema)