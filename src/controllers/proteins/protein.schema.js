import mongoose, { Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";

const proteinSchema = new Schema({
  name: { type: String },
  price: { type: Number },
  restaurant: { type: Schema.Types.ObjectId, ref: "Merchant" },
}, { 
  timestamps: true,
  toJSON: {
    transform(doc, ret) {
      ret.id = ret._id;
      delete ret.__v
    }
  } 
});

proteinSchema.index({ _id: 1, price:1, restaurant: 1 })
proteinSchema.plugin(mongoosePaginate);
export const Protein = mongoose.model("Protein", proteinSchema);