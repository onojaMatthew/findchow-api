import { NextFunction, Request, Response } from 'express';
import { body, query, validationResult } from 'express-validator';
import mongoose from 'mongoose';
import { validation } from '../../config/response';

export const create_validator = [

  body('restaurant')
    .custom((value) => {
      if (!mongoose.Types.ObjectId.isValid(value)) {
        throw new Error('restaurant must be a valid ObjectId');
      }
      return true;
    }).withMessage('restaurant is required and must be a valid MongoDB ObjectId'),

  body('category')
    .custom((value) => {
      if (!mongoose.Types.ObjectId.isValid(value)) {
        throw new Error('category must be a valid ObjectId');
      }
      return true;
    }).withMessage('category is required and must be a valid MongoDB ObjectId'),

  body("extraName").notEmpty().isString().withMessage("Invalid extra name"),

  body("price").notEmpty().isNumeric().withMessage("Invalid price value"),

  body("published").isBoolean().withMessage("Published must be boolean"),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json(validation(errors.array()));
    next();
  }
]

export const list_validator = [
  body('restaurant')
    .custom((value) => {
      if (!mongoose.Types.ObjectId.isValid(value)) {
        throw new Error('restaurant must be a valid ObjectId');
      }
      return true;
    }).withMessage('restaurant is required and must be a valid MongoDB ObjectId'),

  query("page").notEmpty().isString().withMessage("Invalid query param: page"),

  query("limit").notEmpty().isString().withMessage("Invalid query param: limit"),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json(validation(errors.array()));
    next();
  }
]

export const detail_validator = [
  query("extraId").notEmpty().isString().withMessage("Invalid query param: extraId"),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json(validation(errors.array()));
    next();
  }
]


export const category_Id_validator = [
  query("extraCategoryId").notEmpty().isString().withMessage("Invalid query param: extraCategoryId"),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json(validation(errors.array()));
    next();
  }
]

export const update_validator = [
  body('id')
    .custom((value) => {
      if (!mongoose.Types.ObjectId.isValid(value)) {
        throw new Error('id must be a valid ObjectId');
      }
      return true;
    }).withMessage('id is required and must be a valid MongoDB ObjectId'),

  body('restaurant')
    .custom((value) => {
      if (!mongoose.Types.ObjectId.isValid(value)) {
        throw new Error('restaurant must be a valid ObjectId');
      }
      return true;
    }).withMessage('restaurant is required and must be a valid MongoDB ObjectId'),

  body('category')
    .custom((value) => {
      if (!mongoose.Types.ObjectId.isValid(value)) {
        throw new Error('category must be a valid ObjectId');
      }
      return true;
    }).withMessage('category is required and must be a valid MongoDB ObjectId'),

  body("extraName").notEmpty().isString().withMessage("Invalid extra name"),

  body("price").notEmpty().isNumeric().withMessage("Invalid price value"),

  body("published").isBoolean().withMessage("Published must be boolean"),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json(validation(errors.array()));
    next();
  }
];

export const restaurant_validator = [
  query("restaurantId").notEmpty().isMongoId().withMessage("Invalid query param: restaurantId"),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json(validation(errors.array()));
    next();
  }
]