import { Schema, model } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";

const groceryCategorySchema = new Schema({
  name: { type: String },
  image: { type: String },
}, { timestamps: true, toJSON: {
  transform: (doc, ret) => {
    delete ret.__v
  }
}});

groceryCategorySchema.index({ _id: 1, name: 1 });
groceryCategorySchema.plugin(mongoosePaginate);
export const GroceryCategory = model("GroceryCategory", groceryCategorySchema);
