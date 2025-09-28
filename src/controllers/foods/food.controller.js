import { Extra } from './../extra/extra.schema';
import { error, success } from '../../config/response';
import { Category } from '../../controllers/foodCategory/model';
import { GroceryItem } from '../../controllers/groceryItem/item.schema';
import { paginated_data } from '../../middleware/pagination';
import Logger from '../../utils/logger';
import { Food } from './food.schema';
import { isValidObjectId } from 'mongoose';
import { Result } from 'express-validator';

export const create = async (req, res) => {
  try {
    let food = new Food({ 
      name: req.body.name,
      category: req.body.category, 
      description: req.body.description, 
      extras: req.body.extras,
      extrascategory: req.body.extraCategory,
      image_url: req.body.image_url, 
      price: req.body.price, 
      restaurant: req.body.restaurant,
      estimatedPrepTime: req.body.estimatedPrepTime,
      taxRate: req.body.taxRate,
      unit: req.body.unit,
    });

    food = await food.save();
    await Category.findByIdAndUpdate(food.category, { $push: { foods: food._id }}, { new: true });
    return res.json(success("Success", food, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode));
  }
}

export const publishFood = async (req, res) => {
  try {
    let food = await Food.findOneAndUpdate({ restaurant: req.body.restaurantID, _id: req.body.foodID }, { $set: { published: req.body.published }}, { new: true});
    if (!food) 
      food = await GroceryItem.findOneAndUpdate({ merchant_id: req.body.restaurantID, _id: req.body.foodID }, { $set: { published: req.body.published }}, { new: true });
      if (!food) return res.status(404).json(error("Item does not exist", res.statusCode));
    return res.json(success("Food pubished!!", food, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode));
  }
}

export const publishedFoodList = async (req, res) => {
  try {
    const { page, limit } = req.query;
    const publishedFoods = await Food.find({ published: true }).populate("category").populate("restaurant", "first_name last_name restaurant_name email phone_numner discount_amount address");
    if (publishedFoods.length === 0) return res.status(404).json(error("No records found", res.statusCode));
    const result = paginated_data(publishedFoods, +page, +limit);
    return res.json(success("Success", result, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode));
  }
}

export const search = async (req, res) => {
  try {
    const { page, limit, search_term } = req.query
    const query = {$or: [
      {
        name: {
          $eq: search_term
        }
      },
      {
        description: {
          $regex: search_term,
          $options: "i"
        }
      }
    ]}
    let result = await Food.find(query)
    .populate({
      path:"restaurant",
      select: "-reset_password_otp -resetPasswordExpires -food_category -role -ratings -live_order_notification -promotion_notification -device_token -stripe_account_id -email_verified: -connect_account_status -fsa_inspection_certificate -fsa_fhr_image -fsa_current_rating_written -fsa_last_updated_date -fsa_awaiting_inspection_doc -fsa_scheduled_inspection_date -about -customer_note -last_status_update_at -image_url -ratings:"
    })
    .select({
      restaurant: 1,
      extras: -1,
      extrasCategory: -1,
      estimatedPrepTime: -1,
      taxRate: -1,
      ratings: -1,
      published: -1,
      unit: -1,
      weigh: -1
    });

      const pageCount = page ? parseInt(page) : 1;
      const pageLimit = limit ? parseInt(limit) : 20;
      const output = paginated_data(result, pageCount, pageLimit);
      return res.json(success("Success", output, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Internal Server Error.", res.statusCode));
  }
}

export const unpublishedFoodList = async (req, res) => {
  try {
    const { page, limit } = req.query;
    const unpublishedFoods = await Food.find({ published: false }).populate("category").populate("restaurant", "first_name last_name restaurant_name email phone_numner discount_amount address");
    const result = paginated_data(unpublishedFoods, +page, +limit);
    return res.json(success("Success", result, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode));
  }
}

export const getList = async (req, res) => {
  try {
    const { page, limit } = req.query;
    const food = await Food.find({}).populate("category").populate("restaurant", "first_name last_name restaurant_name email phone_numner discount_amount address").populate("extras");
    const result = paginated_data(food, +page, +limit);
    return res.json(success("Success", result, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode));
  }
}

export const restaurantFoods = async (req, res) => {
  try {
    const { restaurant, page, limit } = req.query;
    const food = await Food.find({ restaurant }).populate("category").populate("restaurant", "first_name last_name restaurant_name email phone_numner discount_amount address").populate("extras");
    const result = paginated_data(food, +page, +limit);
    return res.json(success("Success", result, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode));
  }
}

export const updateFood = async (req, res) => {
  try {
    const food = await Food.findByIdAndUpdate({ _id: req.query.id }, req.body, { new: true });
    if (!food) return res.status(404).json(error("Food does not exist", res.statusCode));
    return res.json(success("Success", food, res.statusCode));
  } catch (err) {
    Logger.error(JSON.stringify(err));
    return res.status(500).json(error(err.message, res.statusCode));
  }
}

export const deleteFood = async (req, res) => {
  try {
    const { id } = req.query;
    const food = await Food.findByIdAndDelete({ _id: id });
    if (!food) return res.status(404).json(error("Food does not exist", res.statusCode));
    let category = await Category.findOne({ foods: id });
    if (category) {
      const foods = category.foods.filter((food) => food.toString() !== id.toString());
      category.foods = foods;
      category = await category.save();
    }
    return res.json(success("Success", food, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode));
  }
}

export const getFoodByCategory = async (req, res) => {
  try {
    const { page, limit, category, restaurant } = req.query;
    if (!category || !isValidObjectId(category)) return res.status(400).json(error("Invalid category ID", res.statusCode));
    if (!restaurant || !isValidObjectId(restaurant)) return res.status(400).json(error("Invalid restaurant ID", res.statusCode));
    let food; 
    food = await Food.find({ category, restaurant }).populate("category").populate("restaurant", "first_name last_name email phone_number address").populate("extras").sort({ createdAt: "descending"});
    if (food && food.length === 0) 
      food = await GroceryItem.find({ category, merchant_id: restaurant }).populate("category").populate("merchant_id");
    const result = paginated_data(food, +page, +limit);
    return res.json(success("Success", result, res.statusCode));
  } catch (err) {
    Logger.error(JSON.stringify(err));
    return res.status(500).json(error(err.message, res.statusCode));
  }
}
      
export const getFoodDetails = async (req, res) => {
  try {
    const food = await Food.findById(req.query.id).populate("extrasCategory").populate("category").populate("extras");
    if (!food) return res.status(404).json(error("No records found for your request", res.statusCode));
    return res.json(success("Success", food, res.statusCode));
  } catch (err) {
    Logger.error(JSON.stringify(err));
    return res.status(500).json(error(err.message, res.statusCode));
  }
}    

export const food_extras = async (req, res) => {
  try {
    if (!req.query.food_id) return res.status(400).json(error("Query parameter: food_id is required", res.statusCode));
    const food = await Food.findById(req.query.food_id).populate("extras")
    const extraList = food.extras;

    const extraWithCategories = await Promise.all(
      extraList.map(async (extraObj) => {
        const extraFound = await Extra.findOne({
          category: extraObj.category,
          _id: extraObj._id
        })
          .populate("category", "categoryName")

        return extraFound;
      })
    );
    return res.json(success("Success", extraWithCategories, res.statusCode));

  } catch (err) {
    Logger.error(JSON.stringify(err));
    return res.status(500).json(error("Something went wrong. Please contact support", res.statusCode));
  }
}

export const food_extra_category = async (req, res) => {
  try {
    if (!req.query.food_id) return res.status(400).json(error("Query parameter: food_id is required", res.statusCode));
    const food = await Food.findById(req.query.food_id).populate("extras");

    if (!food) return res.status(404).json(error("No records found for your request", res.statusCode));
    const food_extra_list = food.extraCategory.map(async (extraCat_id) => {
      return await Extra.find({ extraCategory: extraCat_id, _id: { $in: food.extras } }).populate("extraCategory", "categoryName").populate("restaurant", "restaurant_name");

    });


    return res.json(success("Success", { ...food, extras: food_extra_list }, res.statusCode));

  } catch (err) {
    Logger.error(JSON.stringify(err));
    return res.status(500).json(error("Something went wrong. Please contact support", res.statusCode));
  }
}

export const bulkDelete = async (req, res) => {
  try {
    const { productIds } = req.body;
    console.log(productIds)
    if (!Array.isArray(productIds)) return res.status(400).json(error("Invalid params: productIds", res.statusCode));

    let result = await Food.deleteMany({ _id: { $in: productIds }});
    console.log(Result, " first log")
    if (!result) {
      result = await GroceryItem.deleteMany({ _id: { $in: productIds }});
      console.log(Result, " second log")
    }
    if (!result) return res.status(404).json(error("No items found with the provided IDs", res.statusCode));
    return res.json(success("Success", result, res.statusCode));

  } catch (err) {
    console.log(err)
    Logger.error(JSON.stringify(err));
    return res.status(500).json(error("Something went wrong. Please contact support", res.statusCode));
  }
}