import { validationResult, body, query } from "express-validator";
import { validation } from "../../config/response";

export const postValidation = [
  body("name").notEmpty().withMessage("Category name is required"),
  body("description").isString().withMessage("Category name must be a string"),
  body("merchant").isMongoId().withMessage("Invalid merchant ID"),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json(validation(errors.array()));
    next();
  }
];

export const updateValidation = [
  body("name").notEmpty().withMessage("Category name is required"),
  body("name").isString().withMessage("Category name must be a string"),
  body("id").isMongoId().withMessage("Invalid ID"),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json(validation(errors.array()));
    next();
  }
]

export const deleteValidation = [
  query("id").isMongoId().withMessage("Invalid ID"),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json(validation(errors.array()));
    next();
  }
]

export const detailValidation = [
  query("id").isMongoId().withMessage("Invalid ID"),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json(validation(errors.array()));
    next();
  }
]