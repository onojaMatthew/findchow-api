import { model, Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";

const groceryItemSchema = new Schema({
  name: { type: String },
  price: { type: Number, default: 0 },
  unit: { type: String },
  category: { type: Schema.Types.ObjectId, ref: "GroceryCategory" },
  image: { type: String },
  published: { type: Boolean, default: false },
  merchant_id: { type: Schema.Types.ObjectId, ref: "Merchant" },
  weight: { type: Number, default: 0.5 },
}, { timestamps: true, toJSON: {
  transform: (doc, ret) => {
    delete ret.__v;
  }
}});

groceryItemSchema.index({ _id: 1, name: 1, category: 1, unit: 1 });
groceryItemSchema.plugin(mongoosePaginate);
export const GroceryItem = model("GroceryItem", groceryItemSchema);