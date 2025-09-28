import { validationResult, body, query } from "express-validator";
import { validation } from "../../config/response";

export const contactFormValidation = [
  body("first_name").notEmpty().withMessage("First name is required"),
  body("first_name").isString().withMessage("Invalid first name"),
  body("first_name").isLength({ min: 3 }).withMessage("First name must be at least 3 characters long"),
  body("last_name").notEmpty().withMessage("Last name is required"),
  body("last_name").isString().withMessage("Invalid last name"),
  body("last_name").isLength({ min: 3 }).withMessage("Last name must be at least 3 characters long"),
  body("email").isEmail().withMessage("Invalid email address"),
  body("phone").isMobilePhone("en-GB").withMessage("Invalid phone number. Please provide a UK phone number"),
  body("reason").notEmpty().withMessage("Please provide your reason"),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json(validation(errors.array()));
    next();
  }
]

export const contactParamsValidation = [
  query("id").notEmpty().withMessage("Query parameter: ID is required"),
  query("id").isMongoId().withMessage("Query parameter: ID is invalid"),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json(validation(errors.array()));
    next();
  }
]