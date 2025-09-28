import { Router } from 'express';

import { verifyUser } from '../../middleware/auth';
import {
    createExtraCategory,
    deleteExtraCategory,
    getAllExtraCategory,
    getOneExtraCategory,
    restaurantAllExtraCategory,
    updateCategoryWithExtras,
} from './extraCategory.controller';

export const extraCategoryRouter = Router();

extraCategoryRouter.post("/create-extra-Category", verifyUser, createExtraCategory);

extraCategoryRouter.put("/update-extra-Category", verifyUser, updateCategoryWithExtras);

extraCategoryRouter.get("/all-extra-Category", verifyUser, getAllExtraCategory);

extraCategoryRouter.get("/single-extra-Category", verifyUser, getOneExtraCategory);

extraCategoryRouter.get("/restaurant-extra-Category", verifyUser, restaurantAllExtraCategory);

extraCategoryRouter.delete("/delete-extra-Category", verifyUser, deleteExtraCategory);

