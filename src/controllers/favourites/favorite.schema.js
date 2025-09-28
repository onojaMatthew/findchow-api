import mongoose, { Schema } from "mongoose";

const favoriteSchema = new Schema({
  user_id: { type: Schema.Types.ObjectId, ref: "User" },
  merchant_id: [{ type: Schema.Types.ObjectId, ref: "Merchant" }],
}, { timestamps: true });

favoriteSchema.index({ _id: 1, user_id: 1, merchant_id: 1 });
export const Favorite = mongoose.model("Favorite", favoriteSchema);