import { Request, Response } from "express";
import Logger from "../utils/logger";

export default (err, req, res, next) => {
  Logger.error(err.message);

  res.status(500).json( err.message );
}