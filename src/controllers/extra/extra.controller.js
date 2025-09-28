
import { error, success } from '../../config/response';
import { paginated_data } from '../../middleware/pagination';
import { Extra } from './extra.schema';

export const createExtra = async (req, res) => {
  try {
    let extra = await Extra.findOne({ restaurant: req.body.restaurant, extraName: req.body.extraName });

    if (extra) return res.status(400).json(error("Extra with the same name already exists", res.statusCode));
    let newExtra = new Extra({ extraName: req.body.extraName, category: req.body.category, price: req.body.price, restaurant: req.body.restaurant, published: req.body.published });
    newExtra = await newExtra.save();
    return res.json(success("Extra Created!", newExtra, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode));
  }
}

export const getExtraList = async (req, res) => {
  try {
    const { restaurant, page, limit } = req.query;
    const extras = await Extra.find({ restaurant: restaurant });
    const paginatedData = paginated_data(extras, +page, +limit);
    return res.json(success("Success", paginatedData, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode));
  }
}

export const getExtra = async (req, res) => {
  try {
    const extra = await Extra.findById({ _id: req.query.extraId });
    if (!extra) return res.status(404).json(error("No records found", res.statusCode));
    return res.json(success("Success", extra, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode));
  }
}


export const getExtraByExtraCategoryId = async (req, res) => {
  try {
    const extras = await Extra.find({ category: req.query.extraCategoryId }).populate("category", "categoryName").populate("restaurant", "restaurant_name");

    if (!extras.length) return res.status(404).json(error("No records found", res.statusCode));
    return res.json(success("Success", extras, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode));
  }
}

export const restaurantExtraList = async (req, res) => {
  try {
    const { restaurantId } = req.query
    const extras = await Extra.find({ restaurant: restaurantId }).populate("category", "categoryName");
    return res.json(success("Success", extras, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode));
  }
}

export const deleteExtra = async (req, res) => {
  try {
    const { restaurant, extraId } = req.query;
    const result = await Extra.findOneAndDelete({ restaurant, _id: extraId });
    if (!result) return res.status(404).json(error("No records found", res.statusCode));
    return res.json(success("Record deleted!", result, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode));
  }
}

export const update_extra = async (req, res) => {
  try {
    let extra = await Extra.findByIdAndUpdate(req.body.id, req.body, { new: true });
    if (!extra) return res.status(404).json(error("Extra not found", res.statusCode));
    return res.json(success("Success", extra, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode));
  }
}