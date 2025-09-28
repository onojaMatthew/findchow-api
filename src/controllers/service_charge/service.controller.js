import { ServiceCharge } from "./service.schma";
import { error, success } from "../../config/response";

export const create_charge = async (req, res) => {
  try {
    const fee_exists = await ServiceCharge.findOne({ service_name: req.body.service_name });
    if (fee_exists) return res.status(400).json(error("Fee name already exists", res.statusCode));
    let fee = new ServiceCharge(req.body);
    fee = await fee.save();
    return res.json(success("Success", fee, res.statusCode));
  } catch (err) {
    res.status(500).json(error("Something went wrong. Please contact support for assistance", res.statusCode));
  }
}

export const fee_list = async (req, res) => {
  try {
    let fees = await ServiceCharge.find({});
    return res.json(success("Success", fees, res.statusCode));
  } catch (err) {
    res.status(500).json(error("Something went wrong. Please contact support for assistance", res.statusCode));
  }
}

export const fee_details = async (req, res) => {
  try {
    let fee = await ServiceCharge.findById({ _id: req.query.id });
    if (!fee) return res.status(400).json(error("Service fee not found", res.statusCode));
    return res.json(success("Success", fee, res.statusCode));
  } catch (err) {
    res.status(500).json(error("Something went wrong. Please contact support for assistance", res.statusCode));
  }
}

export const fee_update = async (req, res) => {
  try {
    let fee = await ServiceCharge.findByIdAndUpdate({ _id: req.body.id }, req.body, { new: true });
    if (!fee) return res.status(400).json(error("Service fee not found", res.statusCode));
    return res.json(success("Success", fee, res.statusCode));
  } catch (err) {
    res.status(500).json(error("Something went wrong. Please contact support for assistance", res.statusCode));
  }
}

export const fee_delete = async (req, res) => {
  try {
    let fee = await ServiceCharge.findByIdAndDelete({ _id: req.query.id });
    if (!fee) return res.status(400).json(error("Service fee not found", res.statusCode));
    return res.json(success("Success", fee, res.statusCode));
  } catch (err) {
    res.status(500).json(error("Something went wrong. Please contact support for assistance", res.statusCode));
  }
}