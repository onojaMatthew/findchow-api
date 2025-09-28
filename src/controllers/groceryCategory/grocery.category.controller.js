import { GroceryCategory } from "./grocery.category.schema";
import { error, success } from "../../config/response";
import { pagination } from "../../middleware/pagination";
import csv from "csvtojson";
import path from "path";
import { GroceryItem } from "../../controllers/groceryItem/item.schema";

export const createCategory = async (req, res) => {
  try {
    const category = await GroceryCategory.findOne({ name: req.body.name });
    if (category) return res.status(400).json(error(`Category name ${req.body.name} already exists`, res.statusCode));
    let new_category = new GroceryCategory({ name: req.body.name, image: req.body.image });
    await new_category.save();
    return res.json(success("Success", new_category, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Internal Server Error. Please try again after some time", res.statusCode));
  }
}

export const categories = async (req, res) => {
  try {
    const { limit, offset } = pagination(req.query);
    const response = await GroceryCategory.paginate({}, { limit, offset, sort: { name: -1 }});
    return res.json(success("Success", response, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Internal Server Error. Please try again after some time", res.statusCode));
  }
}

export const category = async (req, res) => {
  try {
    let category = await GroceryCategory.findById(req.query.id);
    if (!category) return res.status(404).json(error("Category does not exist", res.statusCode));
    return res.json(success("Success", category, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Internal Server Error. Please try again after some time", res.statusCode));
  }
}

export const updateCategory = async (req, res) => {
  try {
    let category = await GroceryCategory.findByIdAndUpdate(req.body.id, req.body, { new: true });
    if (!category) return res.status(404).json(error("Category does not exist", res.statusCode));
    return res.json(success("Success", category, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Internal Server Error. Please try again after some time", res.statusCode));
  }
}

export const deleteCategory = async (req, res) => {
  try {
    let category = await GroceryCategory.findByIdAndDelete(req.query.id);
    if (!category) return res.status(404).json(error("Category does not exist", res.statusCode));
    return res.json(success("Success", category, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Internal Server Error. Please try again after some time", res.statusCode));
  }
}

export const uploadCategories = async (req, res) => {
  try {
    let filePath = path.resolve(__dirname + "/../Vegetables.csv")
    const result = await csv()
      .fromFile(filePath);

    if (result && result.length >0) {
      for (let data of result) {
        let str = data.weight;
        console.log(str, " the ww¥eith")
        let priceTest = data.Price;

        // Using match with regEx
        let matches = str && str.match(/(\d+)/);
        const price = priceTest.match(/(d+)/);
        const payload = {
          name: data.Name && data.Name,
          price: price ? price[0] : data.Price && data.Price,
          // unit: data.sku code && data.sku code,
          category: "663dd2f9f85aeb330cb9ff8d",
          // image: "",
          merchant_id: "6736735d75a1d19505b3e235",
          weight: matches && matches[0]
        }

          let item = new GroceryItem(payload);
          await item.save();
      }

      
      
      return res.json(success("Success", { message: "Request processed successfully!"}, res.statusCode));
    }
    return res.json("Failed to generate json file")
      
  } catch (err) {
    console.log(err, " the error")
    return res.status(500).json(error("Internal Server Error. Please try again after some time", res.statusCode));
  }
}