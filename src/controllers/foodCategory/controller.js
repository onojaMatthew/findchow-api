import { error, success } from "../../config/response";
import { Category } from "./model";
import { Merchant } from "../../controllers/merchant/merchant.schema";
import Logger from "../../utils/logger";
import { paginated_data, pagination } from "../../middleware/pagination";

export const create = async (req, res) => {
  try {
    const { name, description, merchant } = req.body;
    const foundCategory = await Category.findOne({ name, merchant });
    if (foundCategory) return res.status(400).json(error("Category already exist", res.statusCode));
    let category = new Category({ name, description, merchant });
    category = await category.save();
    await Merchant.findByIdAndUpdate({ _id: merchant }, { $push: { food_category: category._id }}, { new: true });
    return res.json(success("Success", category, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode));
  }
}

export const fetchList = async (req, res) => {
  try {
    const { offset, limit } = pagination(req.query);
    const categories = await Category.paginate({}, { offset, limit, sort: { name: -1 }, populate: ["merchant", "foods"]});
    return res.json(success("Success", categories, res.statusCode));
  } catch (err) {
    Logger.error(JSON.stringify(err));
    return res.status(500).json(error(err.message, res.statusCode))
  }
}

export const category_with_food_ids = async (req, res) => {
  try {
    const { page, limit } = req.query;
    const query = { merchant: req.query.merchant_id }
      
    const result = await Category.find(query).populate("merchant").populate("foods");
    const resultFil = result && result.length > 0 ? result.filter(result => result.foods.length > 0) : result
    const page_count = page ? +page : 1;
    const page_limit = limit ? +limit : 20;
    const output = paginated_data(resultFil, page_count, page_limit);
    return res.json(success("Success", output, res.statusCode));
  } catch (err) {
    Logger.error(JSON.stringify(err));
    return res.status(500).json(error(err.message, res.statusCode));
  }
}
 
export const merchant_category_list = async (req, res) => {
  try {
    const { offset, limit } = pagination(req.query);
    const categories = await Category.paginate({ merchant: req.query.merchant_id }, { offset, limit, sort: { name: -1 }, populate: ["merchant", "foods"]});
    
    return res.json(success("Success", categories, res.statusCode));
  } catch (err) {
    Logger.error(JSON.stringify(err));
    return res.status(500).json(error("Something went wrong", res.statusCode))
  }
}

export const updateCategory = async (req, res) => {
  try {
    const { id } = req.body;
    const category = await Category.findByIdAndUpdate({ _id: id }, req.body, { new: true });
    if (!category) return res.status(404).json(error("Category does not exist", res.statusCode));
    return res.json(success("Record updated", category, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode))
  }
}

export const categoryDetails = async (req, res) => {
  try {
    const { id } = req.query;
    const category = await Category.findById({ _id: id }).populate("merchant", "foods");
    if (!category) return res.status(404).json(error("Category does not exist", res.statusCode));
    return res.json(success("Success", category, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode));
  }
}

export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.query;
    const category = await Category.findByIdAndDelete({ _id: id });
    if (!category) return res.status(404).json(error("Category does not exist", res.statusCode));
    return res.json(success("Record deleted", category, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode));
  }
}
