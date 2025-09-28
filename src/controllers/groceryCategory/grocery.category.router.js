import { Router } from "express";
import { categories, category, createCategory, deleteCategory, updateCategory, uploadCategories } from "./grocery.category.controller";

const router = Router();

router.post("/create", createCategory);
router.get("/list", categories);
router.get("/details", category);
router.put("/update", updateCategory);
router.delete("/delete", deleteCategory);
router.post("/upload", uploadCategories);

export { router as groceryCategoryRouter }