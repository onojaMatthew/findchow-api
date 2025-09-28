import { DeliveryAddress } from "./address.schema";
import { error, success } from "../../config/response";

export const createAddress = async (req, res) => {
  try {
    const { address, user, lat, long } = req.body;
    const addressExists = await DeliveryAddress.findOne({ address, user,lat, long });
    if (!addressExists) {
      let newAddress = new DeliveryAddress({ address: address, user: req.body.user, lat, long });
      await newAddress.save();
      return res.json(success("Success", newAddress, res.statusCode));
    }
    return res.json(success("Success", addressExists, res.statusCode));
  } catch (err) {
    console.log(err)
    return res.status(500).json(error("Internal Server Error. Error: " + err.message, res.statusCode));
  }
}

export const deliveryAddressList = async (req, res, next) => {
  try {
    if (!req.query.user) return res.status(400).json(error("Request param: user is missing in query", res.statusCode));
    const addresses = await DeliveryAddress.find({ user: req.query.user });
    return res.json(success("Success", addresses, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Internal Server Error. Error: " + err.message, res.statusCode));
  }
}

export const deleteAddress = async (req, res) => {
  try {
    const { id } = req.query;
    const address = await DeliveryAddress.findByIdAndDelete(id);
    if (!address) return res.status(error("Address not found", res.statusCode));
    return res.json(success("Success", address, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Internal Server Error. Error: " + err.message, res.statusCode));
  }
}