import mongoose, { Schema } from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';

const ExtraCategorySchema = new Schema({
  categoryName: { type: String, required: true },
  description: { type: String, required: true },
  restaurant: { type: Schema.Types.ObjectId, ref: 'Merchant', required: true },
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

ExtraCategorySchema.index({ _id: 1, restaurant: 1 });
ExtraCategorySchema.plugin(mongoosePaginate);

export const ExtraCategory = mongoose.model("ExtraCategory", ExtraCategorySchema);
