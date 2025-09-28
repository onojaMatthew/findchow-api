import { Request, Response } from "express";
import { Worker } from "worker_threads";
import { Voucher } from "./voucher.schema";
import { error, success } from "../../config/response";
import { User } from "../../controllers/users/users.schema";
import { paginated_data } from "../../middleware/pagination";
import Logger from "../../utils/logger";
import { codeGenerator, log_client_code } from "../../utils/code_gen";

export const create = async (req, res) => {
  try {
    const { emails, name, expiryDate, amount } = req.body;
    if (!Array.isArray(emails)) return res.status(400).json(error("Invalid param: emails. Please provide a list", res.statusCode));
    
    for (let email of emails) {
      let user = await User.findOne({ email });
      if (!user) {
        invalid_emails.push(email)
        continue;
      }
      const userId = user && user._id;
      let isValidVoucher = await Voucher.findOne({ userId });
      // if (isValidVoucher && (isValidVoucher.expiryDate > new Date())){ 
      //   return res.status(400).json(error(There is an active voucher on this account., res.statusCode));
      //   // To be handled with email messages
      // } else 
     
      if (isValidVoucher && (isValidVoucher.expiryDate < new Date())) {
        isValidVoucher.code = log_client_code();
        isValidVoucher.expiryDate = expiryDate;
        isValidVoucher.amount = amount;
        isValidVoucher.balance = amount;
        isValidVoucher.createdAt = new Date();
        await isValidVoucher.save();
      }
      let newVoucher = new Voucher({ amount, code: log_client_code(), balance: amount, name, userId, expiryDate });
      await newVoucher.save();
      await User.findByIdAndUpdate(userId, { $set: { voucher: newVoucher._id }}, { new: true });
      
    }
    
    return res.json(success("Success", { message: "Request completed successfully" }, res.statusCode));
  } catch (err) {
    // Logger.error(JSON.stringify(err))
    return res.status(500).json(error(`Internal Server Error:  ${err.message}`, res.statusCode));
  }
}

export const fetchVouchers = async (req, res) => {
  try {
    const { page, limit } = req.query
    const vouchers = await Voucher.find({})
      .populate("userId", "full_name email phone picture")
      .sort({ createdAt: -1 });

    const pageCount = page ? +page : 1;
    const pageLimit = limit ? +limit : 20;
    const result = paginated_data(vouchers, pageCount, pageLimit);

    return res.json(success("Success", result, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(`Internal Server Error:  ${err.message}`, res.statusCode));
  }
}

export const fetchActiveVouchers = async (req, res) => {
  try {
    const { page, limit } = req.query
    const vouchers = await Voucher.find({ expiryDate: { $gt: new Date()}})
      .populate("userId", "full_name email phone picture")
      .sort({ createdAt: -1 });

    const pageCount = page ? +page : 1;
    const pageLimit = limit ? +limit : 20;
    const result = paginated_data(vouchers, pageCount, pageLimit);

    return res.json(success("Success", result, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(`Internal Server Error:  ${err.message}`, res.statusCode));
  }
}

export const fetchExpiredVouchers = async (req, res) => {
  try {
    const { page, limit } = req.query
    const vouchers = await Voucher.find({ expiryDate: { $lt: new Date()}})
      .populate("userId", "full_name email phone picture")
      .sort({ createdAt: -1 });

    const pageCount = page ? +page : 1;
    const pageLimit = limit ? +limit : 20;
    const result = paginated_data(vouchers, pageCount, pageLimit);

    return res.json(success("Success", result, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(`Internal Server Error:  ${err.message}`, res.statusCode));
  }
}

export const fetchVoucher = async (req, res) => {
  try {
    const { id } = req.query
    const voucher = await Voucher.findById({ _id: id })
      .populate("userId", "full_name email phone picture");

    return res.json(success("Success", voucher, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(`Internal Server Error:  ${err.message}`, res.statusCode));
  }
}

export const updateVoucher = async (req, res) => {
  try {
    const { id } = req.query
    const voucher = await Voucher.findByIdAndUpdate({ _id: id }, req.body, { new: true });
    if (!voucher) return res.status(400).json(error("No records found", res.statusCode));
    const result = await Voucher.findById({ _id: id })
      .populate("userId", "full_name email phone picture");

    return res.json(success("Success", result, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(`Internal Server Error:  ${err.message}`, res.statusCode));
  }
}

export const deleteVoucher = async (req, res) => {
  try {
    const { id } = req.query
    const voucher = await Voucher.findByIdAndDelete({ _id: id })
    
    if (!voucher) return res.status(400).json(error("No records found", res.statusCode));
    return res.json(success("Success", voucher, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(`Internal Server Error:  ${err.message}`, res.statusCode));
  }
}