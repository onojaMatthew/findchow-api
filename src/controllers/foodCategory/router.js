import { Router } from "express";
import { verifyUser } from "../../middleware/auth";
import { categoryDetails, category_with_food_ids, create, deleteCategory, fetchList, merchant_category_list, updateCategory } from "./controller";
import { deleteValidation, detailValidation, postValidation, updateValidation } from "./validation";

const router = Router();

router.post("/create", verifyUser, postValidation, create);
router.put("/update", verifyUser, updateValidation, updateCategory);
router.get("/list", fetchList);
router.get("/merchant/list", merchant_category_list);
router.get("/details", detailValidation, categoryDetails);
router.delete("/delete", verifyUser, deleteValidation, deleteCategory);
router.get("/merchant/categories", verifyUser, category_with_food_ids);

export default router;