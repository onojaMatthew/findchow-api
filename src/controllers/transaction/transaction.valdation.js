import { body, query, validationResult, } from "express-validator";
import { validation } from "../../config/response";
import { NextFunction, Request, Response } from "express";

export const transaction_validator = [
  body("amount").notEmpty().isNumeric().withMessage("Invalid transaction amount"),
  body("customer_id").notEmpty().isMongoId().withMessage("Invalid customer id"),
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

export const customer_list_validator = [
  query("page").notEmpty().isString().withMessage("Invalid query param: page"),
  query("limit").notEmpty().isString().withMessage("Invalid query param: limit"),
  query("customer_id").notEmpty().isMongoId().withMessage("Invalid query param: customer_id"),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json(validation(errors.array()));
    next();
  }
]