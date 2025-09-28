import mongoose, { Schema } from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';


const ExtraSchema = new Schema({
  restaurant: { type: Schema.Types.ObjectId, ref: 'Merchant', required: true },
  category: { type: Schema.Types.ObjectId, ref: 'ExtraCategory', required: true },
  extraName: { type: String, required: true },
  price: { type: Number, required: true },
  published: { type: Boolean, default: true },
}, {
  timestamps: true,
  toJSON: {
    transform(doc, ret) {
      ret.id = ret._id;
      delete ret._id;
      delete ret.__v;
    }
  }
});

ExtraSchema.index({ _id: 1, price: 1, restaurant: 1 })
ExtraSchema.plugin(mongoosePaginate);
export const Extra = mongoose.model("Extra", ExtraSchema);