import { Referral } from "./referral.schema";
import { error, success } from "../../config/response";
import { User } from "../users/users.schema";
import { referral_code } from "../../utils/code_gen";
import { Order } from "../order/order.schema";
import mongoose, { isValidObjectId } from "mongoose";

export const createReferral = async (req, res) => {
  const { userId } = req.query;
  try {
    const userExists = await User.findById(userId);
    if (!userExists) return res.status(404).json(error("User not found", res.statusCode));
    const referral = await Referral.findOne({ owner: userId });
    if (referral) return res.json(success("Success", referral, res.statusCode));
    const { full_name } = userExists;
    const firstName = full_name.split(" ")[0];
    const code = `${firstName}${referral_code()}`;

    let newReferral = new Referral({ owner: userId, code });
    await newReferral.save();
    return res.json(success("Success", newReferral, res.statusCode));
  } catch (err) {
    console.log(err)
    return res.status(500).json(error("Internal Server Error", res.statusCode));
  }
}

export const updateReferral = async (data) => {
  const { userId, orderId } = data;
  try {
    const user_id = new mongoose.Types.ObjectId(userId);
    let userExists = await User.findOne({ made_first_order: false, _id: user_id });
    if (userExists) {
      const { referral_code } = userExists;
      let codeExists = await Referral.findOneAndUpdate(
        { code: referral_code.toUpperCase() },
        { $inc: { amount: +5 }, $push: { users: { userId, name: userExists.full_name, status: "completed" }}},
        { new: true }
      );
      if (codeExists) {
        userExists.made_first_order = true;
        await userExists.save();
        await Order.findByIdAndUpdate(orderId, { $set: { referral_code: codeExists._id }}, { new: true });
      }
    }
  } catch (err) {
    console.log(err)
  }
}