import { Router } from 'express';

import { verifyUser } from '../../middleware/auth';
import {
    createExtra,
    deleteExtra,
    getExtra,
    getExtraByExtraCategoryId,
    getExtraList,
    restaurantExtraList,
    update_extra,
} from './extra.controller';
import {
    category_Id_validator,
    create_validator,
    detail_validator,
    list_validator,
    restaurant_validator,
} from './extra.validator';

export const extraRouter = Router();

extraRouter.post("/create", verifyUser, create_validator, createExtra);
extraRouter.put("/update", verifyUser, update_extra);
extraRouter.get("/all", list_validator, getExtraList);
extraRouter.get("/details", detail_validator, getExtra);
extraRouter.get("/extra-by-category-id", category_Id_validator, getExtraByExtraCategoryId);
extraRouter.get("/restaurant", restaurant_validator, restaurantExtraList);
extraRouter.delete("/delete", verifyUser, detail_validator, deleteExtra);