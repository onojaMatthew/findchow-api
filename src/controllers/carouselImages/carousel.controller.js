import { Carousel_image } from "./carousel.schema";
import { error, success } from "../../config/response";

export const createCarousel = async (req, res) => {
  try {
    const carouselExists = await Carousel_image.findOne({ carousel_image: req.body.carousel_image });
    if (!carouselExists) {
      let newCarousel = new Carousel_image({ carousel_image: req.body.carousel_image });
      await newCarousel.save();
      return res.json(success("Success", newCarousel, res.statusCode));
    }
    return res.json(success("Success", carouselExists, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Internal Server Error. Please try again later.", res.statusCode));
  }
}

export const carouselList = async (req, res) => {
  try {
    const carousel = await Carousel_image.find({}).sort({ createdAt: -1 });
    return res.json(success("Success", carousel, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Internal Server Error. Please try again later.", res.statusCode));
  }
}

export const updateCarousel = async (req, res) => {
  try {
    const { id, carousel_image } = req.body;
    const updatedCarousel = await Carousel_image.findByIdAndUpdate({ _id: id }, { $set: { carousel_image }}, { new: true });
    if (!updatedCarousel) return res.status(400).json(error("Carousel image not found", res.statusCode));
    return res.json(success("Success", updatedCarousel, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Internal Server Error. Please try again later.", res.statusCode));
  }
}

export const deleteCarousel = async (req, res) => {
  try {
    const deletedCarousel = await Carousel_image.findByIdAndDelete(req.query.id);
    if (!deletedCarousel) return res.status(400).json(error("Carousel image not found", res.statusCode));
    return res.json(success("Success", deletedCarousel, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Internal Server Error. Please try again later.", res.statusCode));
  }
}