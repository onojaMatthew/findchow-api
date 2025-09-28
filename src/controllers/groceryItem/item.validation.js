import { validationResult, body } from "express-validator";
import { validation } from "../../config/response";

export const groceryItemValidation = [
  body("name").notEmpty().withMessage("Item name is required"),
  body("name").isString().withMessage("Invalid item name"),
  body("image").notEmpty().withMessage("Item image is required"),
  body("image").isString().withMessage("Invalid item image"),
  body("category").isMongoId().withMessage("Invalid category. Please select a category"),
  body("unit").notEmpty().withMessage("Item price unit is required"),
  body("unit").isString().withMessage("Invalid price unit provided"),
  body("price").notEmpty().withMessage("Item price is required"),
  body("price").isNumeric().withMessage("Invalid item price"),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json(validation(errors.array()));
    next();
  }
]