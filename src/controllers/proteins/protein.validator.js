import { body, query, validationResult } from "express-validator";
import { validation } from "../../config/response";

export const create_validator = [
  body("name").notEmpty().isString().withMessage("Invalid role name"),
  body("price").notEmpty().isNumeric().withMessage("Invalid price value"),
  body("restaurant").isMongoId().withMessage("Invalid restaurant ID"),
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

export const detail_validator = [
  query("id").notEmpty().isString().withMessage("Invalid query param: id"),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json(validation(errors.array()));
    next();
  }
]

export const update_validator = [
  body("name").notEmpty().isString().withMessage("Invalid role name"),
  body("id").notEmpty().isString().withMessage("Invalid role id"),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json(validation(errors.array()));
    next();
  }
];

export const restaurant_validator = [
  query("restaurant").notEmpty().isMongoId().withMessage("Invalid query param: restaurant"),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json(validation(errors.array()));
    next();
  }
]