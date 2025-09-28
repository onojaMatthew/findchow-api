import { validationResult, body, query } from "express-validator";
import { validation } from "../../config/response";

export const create_validator = [
  // body("service_name").notEmpty().isString().withMessage("Invalid service fee name"),
  body("service_name").isIn([ "customer", "merchant"]).withMessage("Service name must be one of customer or merchant"),
  body("service_fee").notEmpty().isNumeric().withMessage("Invalid service fee"),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json(validation(errors.array()));
    next();
  }
]

export const update_validator = [
  body("id").notEmpty().withMessage("Service fee id is required"),
  body("id").isMongoId().withMessage("Invalid service fee id"),
  body("service_fee").isNumeric().withMessage("Invalid service fee"),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json(validation(errors.array()));
    next();
  }
];

export const query_validator = [
  query("id").notEmpty().isMongoId().withMessage("Invalid query params: id"),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json(validation(errors.array()));
    next();
  }
];