import { Router } from "express";
import { 
  createItem, 
  deleteItem, 
  findMerchantItemsByCategory, 
  getMerchantGroceryItems, 
  item, 
  items, 
  publishedGroceryFood, 
  search, 
  searchItems, 
  updateItem 
} from "./item.controller";

const router = Router();

router.post("/create", createItem);
router.get("/list", items);
router.get("/details", item);
router.get("/search", searchItems);
router.put("/update", updateItem);
router.delete("/delete", deleteItem);
router.get("/merchant/items", getMerchantGroceryItems);
router.get("/by/category", findMerchantItemsByCategory);
router.get("/published", publishedGroceryFood);
router.get("/search/grocery", search)


export { router as GroceryItemRouter }