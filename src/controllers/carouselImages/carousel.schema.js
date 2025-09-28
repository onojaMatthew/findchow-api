import { Schema, model } from "mongoose";

const carouselSchema = new Schema({
  carousel_image: { type: String }
}, { timestamps: true });

export const Carousel_image = model("Carousel_image", carouselSchema);