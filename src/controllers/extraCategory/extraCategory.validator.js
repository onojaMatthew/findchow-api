import { body, query, validationResult } from 'express-validator';
import mongoose from 'mongoose';

import { validation } from '../../config/response';



export const create_validator = [
  body('categoryName')
    .isString().withMessage('categoryName must be a string')
    .notEmpty().withMessage('categoryName is required'),

  body('description')
    .isString().withMessage('description must be a string')
    .notEmpty().withMessage('categoryName is required'),

  body('restaurant')
    .custom((value) => {
      if (!mongoose.Types.ObjectId.isValid(value)) {
        throw new Error('restaurant must be a valid ObjectId');
      }
      return true;
    }).withMessage('restaurant is required and must be a valid MongoDB ObjectId'),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json(validation(errors.array()));
    next();
  }
];

export const update_validator = [

  body('categoryId')
    .custom((value) => {
      if (!mongoose.Types.ObjectId.isValid(value)) {
        throw new Error('categoryId must be a valid ObjectId');
      }
      return true;
    }).withMessage('categoryId is required and must be a valid MongoDB ObjectId'),

  body('categoryName')
    .isString().withMessage('categoryName must be a string')
    .notEmpty().withMessage('categoryName is required'),

  body('description')
    .isString().withMessage('allRelatedExtras must be an array')
    .notEmpty().withMessage('categoryName is required'),

  body('restaurant')
    .custom((value) => {
      if (!mongoose.Types.ObjectId.isValid(value)) {
        throw new Error('restaurant must be a valid ObjectId');
      }
      return true;
    }).withMessage('restaurant is required and must be a valid MongoDB ObjectId'),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json(validation(errors.array()));
    next();
  }
];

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
  body('categoryId')
    .custom((value) => {
      if (!mongoose.Types.ObjectId.isValid(value)) {
        throw new Error('categoryId must be a valid ObjectId');
      }
      return true;
    }).withMessage('categoryId is required and must be a valid MongoDB ObjectId'),


  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json(validation(errors.array()));
    next();
  }
]


export const restaurant_validator = [
  query("restaurant").notEmpty().isMongoId().withMessage("Invalid query param: restaurant"),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json(validation(errors.array()));
    next();
  }
]

export const delete_validator = [
  query("restaurant").notEmpty().isMongoId().withMessage("Invalid query param: restaurant"),
  query("id").notEmpty().isMongoId().withMessage("Invalid query param: id"),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(422).json(validation(errors.array()));
    next();
  }
]
