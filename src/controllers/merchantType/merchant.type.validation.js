import { validation } from "../../config/response";
import { NextFunction, Request, Response } from "express";
import { validationResult, body, query } from "express-validator";

export const createValidator = [
  body("name").isString().withMessage("Merchant type must be a string"),
  body("name").isLength({ min: 3 }).withMessage("Merchant type must be at least 3 characters long"),
  body("name").notEmpty().withMessage("Merchant type is required"),
  body("image_url").notEmpty().withMessage("Merchant type image is required"),
  body("image_url").isString().withMessage("Invalid image. Please provide a valid image for this user type"),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json(validation(errors.array()));
    next();
  }
]

export const updateValidation = [
  body("name").isString().withMessage("Merchant type must be a string"),
  body("name").isLength({ min: 3 }).withMessage("Merchant type must be at least 3 characters long"),
  body("name").notEmpty().withMessage("Merchant type is required"),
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