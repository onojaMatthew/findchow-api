import { model, Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";

const customerContactSchema = new Schema({
  first_name: { type: String },
  last_name: { type: String },
  email: { type: String },
  phone: { type: String },
  reason: { type: String },
  message: { type: String },
  status: { type: String, enum: ["new", "viewed", ], default: "new"},
}, { 
  timestamps: true,
  toJSON: {
    transform: (docs, ret) => {
      delete ret.__v;
      ret.id = ret._id;
      delete ret._id;
    }
  }
});

customerContactSchema.index({ _id: 1, first_name: 1, last_name: 1, email: 1, phone: 1, status: 1 });
customerContactSchema.plugin(mongoosePaginate);
export const CustomerContact = model("CustomerContact", customerContactSchema)