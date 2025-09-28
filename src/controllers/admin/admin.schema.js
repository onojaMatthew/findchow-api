import { Schema, model } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";

const adminSchema = new Schema({
  full_name: { type: String },
  email: { type: String },
  position: { type: String },
  password: { type: String },
  role: { type: Schema.Types.ObjectId, ref: "Role" },
  photo: { type: String },
  phone: { type: String },
  reset_password_otp: { type: Number },
  resetPasswordExpires: { type: Date },
}, {
  timestamps: true,
  toJSON: {
    transform: (docs, ret) => {
      ret.id = ret._id;
      delete ret.password;
      delete ret.__v
    }
  }
});

adminSchema.index({ _id: 1, first_name: 1, last_name: 1, email: 1, phone: 1});
adminSchema.plugin(mongoosePaginate);

export const Admin = model("Admin", adminSchema);