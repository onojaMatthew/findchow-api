import { model, Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2"

const employeeSchema = new Schema({
  first_name: { type: String },
  last_name: { type: String },
  email: { type: String, unique: true },
  phone_number: { type: String },
  password: { type: String },
  permission: [{ type: String }],
  photo: { type: String },
}, { timestamps: true, toJSON: {
  transform(doc, ret, options) {
    delete ret.password;
    delete ret.__v;
  }
}});

employeeSchema.index({ _id: 1, first_name: 1, last_name: 1 })
employeeSchema.plugin(mongoosePaginate);
export const Employee = model("Employee", employeeSchema);