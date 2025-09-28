import { body, query, validationResult } from "express-validator";
import { validation } from "../../config/response";

export const create_validator = [
  body("full_name").notEmpty().isString().withMessage("Your full name is required"),
  body("email").notEmpty().isEmail().withMessage("Invalid email address"),
  body("phone").isMobilePhone("en-GB").withMessage("Invalid phone number"),
  body("business_category").isMongoId().withMessage("Invalid business category"),
  body("business_name").notEmpty().isString().withMessage("Your business name is required"),
  body("city").notEmpty().isString().withMessage("Please provide your city name"),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json(validation(errors.array()));
    next();
  }
]

export const list_validator = [
  query("page").notEmpty().isString().withMessage("Invalid query param: page"),
  query("limit").notEmpty().isString().withMessage("Invalid query param: limit"),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json(validation(errors.array()));
    next();
  }
]

export const search_validator = [
  query("search_term").notEmpty().isString().withMessage("Invalid query param: search_term"),
  query("page").notEmpty().isString().withMessage("Invalid query param: page"),
  query("limit").notEmpty().isString().withMessage("Invalid query param: limit"),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json(validation(errors.array()));
    next();
  }
]

export const detail_validator = [
  query("id").notEmpty().isString().withMessage("Invalid query param: id"),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json(validation(errors.array()));
    next();
  }
]