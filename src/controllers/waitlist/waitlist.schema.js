import mongoose, { Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2";

const waitlistSchema = new Schema({
  email: { type: String },
  name: { type: String },
}, { timestamps: true });

waitlistSchema.plugin(mongoosePaginate);
export const WaitList = mongoose.model("WaitList", waitlistSchema);