import { Protein } from "./protein.schema";
import { success, error } from "../../config/response";
import { paginated_data } from "../../middleware/pagination";

export const createProtein = async (req, res) => {
  try {
    let data = req.body;
    let protein = await Protein.findOne({ restaurant: data.restaurant, name: data.name });
    // if (protein) return res.status(400).json(error("Protein already exists", res.statusCode));
    let newProtein = new Protein({ name: data.name, price: data.price, restaurant: data.restaurant });
    newProtein = await newProtein.save();
    return res.json(success("Protein Created!", newProtein, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode));
  }
}

export const getProteinList = async (req, res) => {
  try {
    const { page, limit } = req.query;
    const proteins = await Protein.find({}).populate("restaurant");
    const paginatedData = paginated_data(proteins, +page, +limit);
    return res.json(success("Success", paginatedData, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode));
  }
}

export const getProtein = async (req, res) => {
  try {
    const protein = await Protein.findById({ _id: req.query.id });
    if (!protein) return res.status(404).json(error("No records found", res.statusCode));
    return res.json(success("Success", protein, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode));
  }
}

export const restaurantProteinList = async (req, res) => {
  try {
    const { restaurant } = req.query
    const proteins = await Protein.find({ restaurant }).populate("restaurant");
    return res.json(success("Success", proteins, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode));
  }
}

export const deleteProtein = async (req, res) => {
  try {
    const { restaurant, id } = req.query;
    const result = await Protein.findOneAndDelete({ restaurant, _id: id });
    if (!result) return res.status(404).json(error("No records found", res.statusCode));
    return res.json(success("Record deleted!", result, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode));
  }
}

export const update_protein = async (req, res) => {
  try {
    let protein = await Protein.findByIdAndUpdate(req.body.protein_id, req.body, { new: true });
    if (!protein) return res.status(404).json(error("Protein not found", res.statusCode));
    return res.json(success("Success", protein, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode));
  }
}