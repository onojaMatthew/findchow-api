import { model, Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";

const discountUserSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User" },
  amount: { type: Number },
  device_id: { type: String },
  email: { type: String },
}, { timestamps: true, toJSON: {
  transform(doc, ret, options) {
    delete ret.__v;
  },
}})

discountUserSchema.index({ _id: 1, email: 1 });
discountUserSchema.plugin(mongoosePaginate);

export const DiscountUser = model("DiscountUser", discountUserSchema);
