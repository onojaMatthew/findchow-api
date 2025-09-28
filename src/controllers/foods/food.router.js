import { Router } from 'express';

import { verifyUser } from '../../middleware/auth';
import {
  bulkDelete,
  create,
  deleteFood,
  food_extra_category,
  food_extras,
  getFoodByCategory,
  getFoodDetails,
  getList,
  publishedFoodList,
  publishFood,
  restaurantFoods,
  search,
  unpublishedFoodList,
  updateFood,
} from './food.controller';
import { createValidator, listValidator, merchantFoodValidator, publishValidator, queryValidator } from './food.validation';

export const foodRoutes = Router();

foodRoutes.post("/create", verifyUser, createValidator, create);
foodRoutes.put("/publish", publishValidator, publishFood);
foodRoutes.get("/published", listValidator, publishedFoodList);
foodRoutes.get("/unpublished", verifyUser, listValidator, unpublishedFoodList);
foodRoutes.get("/all", listValidator, getList);
foodRoutes.get("/details", getFoodDetails);
foodRoutes.get("/by_category", getFoodByCategory);
foodRoutes.get("/restaurant/food", merchantFoodValidator, restaurantFoods);
foodRoutes.put("/update", verifyUser, queryValidator, updateFood);
foodRoutes.delete("/delete", verifyUser, queryValidator, deleteFood);
foodRoutes.get("/extras", food_extras);
foodRoutes.get("/food-extras", queryValidator, food_extra_category);
foodRoutes.get("/search", search);
foodRoutes.delete("/bulk/delete", verifyUser, bulkDelete);