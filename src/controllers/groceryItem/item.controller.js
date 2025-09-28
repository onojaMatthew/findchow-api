import { GroceryItem } from "./item.schema";
import { success, error } from "../../config/response";
import { paginated_data, pagination } from "../../middleware/pagination";
import { isValidObjectId } from "mongoose";
import Logger from "../../utils/logger";

export const createItem = async (req, res) => {
  try {
    const { name, image, price, unit, category, merchant_id, weight } = req.body;
   
    if (!name || typeof name !== "string") return res.status(400).json(error("Item name is required", res.statusCode));
    if (!image || typeof image !== "string") return res.status(400).json(error("Item image is required", res.statusCode));
    if (!price || typeof price !== "number") return res.status(400).json(error("Item price is required", res.statusCode));
    if (!unit || typeof unit !== "string") return res.status(400).json(error("Item unit is required", res.statusCode));
    if (!category || !isValidObjectId(category)) return res.status(400).json(error("Item category is required", res.statusCode));
    if (!merchant_id || !isValidObjectId(merchant_id)) return res.status(400).json(error("Invalid merchant ID", res.statusCode));
    if (!weight || weight == 0) return res.status(400).json(error("Item weight is required and must be greater than 0", res.statusCode));
    const itExists = await GroceryItem.findOne({ name: name.toLowerCase() });
    if (itExists) return res.status(400).json(error("Item name arealdy exists", res.statusCode));
    let item = new GroceryItem({ 
      name: name.toLowerCase(), 
      merchant_id, 
      image, 
      price, 
      unit: unit.toLowerCase(), 
      category,
    });
    await item.save();
    return res.json(success("Success", item, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Internal Server Error. Please contact support", res.statusCode))
  }
}

export const items = async (req, res) => {
  try {
    const { limit, offset } = pagination(req.query);
    const items = await GroceryItem.paginate({}, { populate: [ "category" ], limit, offset, sort: { name: -1 }});
    return res.json(success("Success", items, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Internal Server Error. Please contact support", res.statusCode))
  }
}

export const findMerchantItemsByCategory = async (req, res) => {
  try {
    const { limit, offset } = pagination(req.query);
    const { merchant_id, category } = req.query;
    const items = await GroceryItem.paginate({ merchant_id, category }, { populate: [ "category" ], limit, offset, sort: { name: -1 }});
    return res.json(success("Success", items, res.statusCode));
  } catch (err) {
    Logger.error(JSON.stringify(err))
    return res.status(500).json(error("Internal Server Error. Please contact support", res.statusCode));
  }
}

export const item = async (req, res) => {
  try {
    const { id } = req.query;
    const result = await GroceryItem.findById(id).populate("category");
    return res.json(success("Success", result, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Internal Server Error. Please contact support", res.statusCode))
  }
}

export const getMerchantGroceryItems = async (req, res) => {
  try {
    const { limit, offset } = pagination(req.query);
    const items = await GroceryItem.paginate({ merchant_id: req.query.merchant_id }, { limit, offset, populate: [ "category" ], sort: { name: -1}});
    return res.json(success("Success", items, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Internal Server Error. Please contact support", res.statusCode));
  }
}


export const publishedGroceryFood = async (req, res) => {
  try {
    const { limit, offset } = pagination(req.query);
    const grocery = await GroceryItem.paginate({}, { sort: { name: -1 }, limit, offset, populate: [ "merchant_id" ] });
    return res.json(success("Success", grocery, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Internal Server Error. Please contact support", res.statusCode));
  }
}

export const searchItems = async (req, res) => {
  try {
    const { search_term } = req.query;
    const { limit, offset } = pagination(req.query);
    const result = await GroceryItem.paginate({ $or: [
      {
        name:{
          $regex: search_term,
          $options: "i"
        }
      },
      {
        unit: {
          $regex: search_term,
          $options: "i"
        }
      },
      {
        $addFields: {
          category: { $toString: "$category" },
          price: { $toString: "$price" }
        }
      },
      {
        category: {
          $regex: search_term,
          $options: "i"
        }
      },
      {
        price: {
          $regex: search_term,
          $options: "i",
        }
      }
    ]}, { limit, offset, populate: [ "category" ], sort: { name: -1 }});
    return res.json(success("Success", result, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Internal Server Error. Please contact support", res.statusCode));
  }
}

export const search = async (req, res) => {
  try {
    const { page, limit, search_term } = req.query;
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
    let result = await GroceryItem.find(query)
      .populate({
        path:"merchant_id",
        select: "-reset_password_otp -resetPasswordExpires -live_order_notification -promotion_notification -device_token -stripe_account_id -email_verified: -connect_account_status -fsa_inspection_certificate -fsa_fhr_image -fsa_current_rating_written -fsa_last_updated_date -fsa_awaiting_inspection_doc -fsa_scheduled_inspection_date -about -customer_note -last_status_update_at -image_url -ratings:"
      })
      .select({
        merchant_id: 1,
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
    console.log(err)
    return res.status(500).json(error("Internal Server Error.", res.statusCode));
  }
}

export const updateItem = async (req, res) => {
  try {
    const updatedItem = await GroceryItem.findByIdAndUpdate(req.body.id, req.body, { new: true });
    if (!updatedItem) return res.status(404).json(error("Item not found", res.statusCode));
    return res.json(success("Success", updatedItem, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Internal Server Error. Please contact support", res.statusCode));
  }
}

export const deleteItem = async (req, res) => {
  try {
    const result = await GroceryItem.findByIdAndDelete(req.query.id);
    if (!result) return res.status(404).json(error("Item not found", res.statusCode));
    return res.json(success("Success", result, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Internal Server Error. Please contact support", res.statusCode));
  }
}