import { model, Schema } from "mongoose";

const blogSchema = new Schema({
  title: { type: String },
  body: { type: String },
  image: { type: String }
}, { timestamps: true });


export const Blog = model("Blog", blogSchema);