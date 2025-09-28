
import { error, success } from '../../config/response';
import { paginated_data } from '../../middleware/pagination';
import { ExtraCategory } from './extraCategory.schema';
import { isValidObjectId } from 'mongoose';

export const createExtraCategory = async (req, res) => {
  try {
    const { categoryName, description, restaurant } = req.body;
    if (!categoryName) return res.status(400).json(error("Category name is required", res.statusCode));
    if (!description) return res.status(400).json(error("Description name is required", res.statusCode));
    if (!restaurant || !isValidObjectId(restaurant)) return res.status(400).json(error("Invalid merchant ID", res.statusCode));


    let extraCategory = await ExtraCategory.findOne({ restaurant: req.body.restaurant, categoryName: req.body.categoryName });

    if (extraCategory) return res.status(400).json(error("You already have an Extra Category with the same name !", res.statusCode));

    let newExtraCategory = new ExtraCategory({ ...req.body });

    const newExtraCategoryCreated = await newExtraCategory.save();

    return res.status(200).json(success("Extra Category Created!", newExtraCategoryCreated, res.statusCode));

  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode));
  }
}

export const updateCategoryWithExtras = async (req, res) => {
  try {
    const { categoryName, description, restaurant, categoryId } = req.body;

    if (!categoryName) return res.status(400).json(error("Category name is required", res.statusCode));

    if (!description) return res.status(400).json(error("Description name is required", res.statusCode));

    if (!restaurant || !isValidObjectId(restaurant)) return res.status(400).json(error("Invalid merchant ID", res.statusCode));

    if (!categoryId || !isValidObjectId(categoryId)) return res.status(400).json(error("Invalid category ID", res.statusCode));

    let extraCategory = await ExtraCategory.findByIdAndUpdate(categoryId, req.body, { new: true });

    if (!extraCategory) return res.status(404).json(error("Extra category not found", res.statusCode));

    return res.json(success("Success", extraCategory, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode));
  }
}

export const getAllExtraCategory = async (req, res) => {
  try {
    const { page, limit } = req.query;
    const extraCategoryList = await ExtraCategory.find({})
    let pageCount = page ? +page : 1;
    let pageLimit= limit ? +limit : 20;
    const paginatedData = paginated_data(extraCategoryList, pageCount, pageLimit);
    return res.json(success("Success", paginatedData, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode));
  }
}

export const getOneExtraCategory = async (req, res) => {
  try {
    if (!req.query.categoryId || !isValidObjectId(req.query.categoryId)) return res.status(400).json(error("Invalid category ID", res.statusCode));
    const extraCategory = await ExtraCategory.findById({ _id: req.query.categoryId });
    if (!extraCategory) return res.status(404).json(error("No records found. This extra category does not exist", res.statusCode));
    return res.json(success("Success", extraCategory, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode));
  }
}

export const restaurantAllExtraCategory = async (req, res) => {
  try {
    const { restaurant } = req.query
    if (!restaurant || !isValidObjectId(restaurant)) return res.status(400).json(error("Invalid merchant ID", res.statusCode));
    const allExtraCategoryOfResto = await ExtraCategory.find({ restaurant })
    return res.json(success("Success", allExtraCategoryOfResto, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode));
  }
}

export const deleteExtraCategory = async (req, res) => {
  try {
    const { restaurant, categoryId } = req.query;
    if (!restaurant || !isValidObjectId(restaurant)) return res.status(400).json(error("Invalid merchant ID", res.statusCode));
    if (!categoryId || !isValidObjectId(categoryId)) return res.status(400).json(error("Invalid category ID", res.statusCode));
    const result = await ExtraCategory.findOneAndDelete({ restaurant, _id: categoryId });
    if (!result) return res.status(404).json(error("No records found", res.statusCode));
    return res.json(success("Record deleted!", result, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode));
  }
}
