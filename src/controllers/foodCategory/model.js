import { model, Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2"

const categorySchema = new Schema({
  name: { type: String },
  description: { type: String },
  foods: [{ type: Schema.Types.ObjectId, ref: "Food" }],
  merchant: { type: Schema.Types.ObjectId, ref: "Merchant" }
}, { timestamps: true });

categorySchema.index({ _id: 1, name: 1, description: 1, merchant: 1 });
categorySchema.plugin(mongoosePaginate);
export const Category = model("Category", categorySchema);