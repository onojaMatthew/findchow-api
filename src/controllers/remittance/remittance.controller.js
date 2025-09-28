import { Transaction } from "../transaction/transaction.schema";
import { Merchant } from "../merchant/merchant.schema";
import Stripe from "stripe";
import { Remittance } from "./remittance.schema";
import { transaction_code } from "../../utils/code_gen";
import Logger from "../../utils/logger";
import key from "../../config/key";
import { error, success } from "../../config/response";
import { customer_stripe_details } from "../../utils/util";

const stripe = new Stripe(key.STRIPE_KEY, { "apiVersion": "2022-11-15" });

export const create_remittance = async () => {
  try {
    const merchant_ids = await Transaction.find({ status: { $eq: "open" }}).select("merchant");
    if (merchant_ids && merchant_ids.length > 0) {
      let merchant_transactions;
      let transactions_amount;
      let transaction_ids;
      let merchant_obj = [];
      for (let i = 0; i < merchant_ids.length; i++) {
        const id = merchant_ids[i];
        if (merchant_obj.indexOf(id.merchant.toString()) === -1) {
          merchant_transactions = await Transaction.find({ merchant: id.merchant, status: "open" });
          if (merchant_transactions.length > 0) {
            transactions_amount = merchant_transactions.map((t) => t.amount).reduce((a,b) => a + b, 0).toFixed(2);
            transaction_ids = merchant_transactions.map(t => t._id);
          }
          merchant_obj.push(id.merchant.toString());
        }
      }
      
      for (let merchant_id of merchant_obj) {
        const merchant = await Merchant.findById(merchant_id).select("bank_details");
        if (merchant && merchant.bank_details) {
          let remittance = new Remittance({
            amount: transactions_amount,
            transactions: transaction_ids,
            merchant: merchant_id,
            stripe_account_id: merchant.stripe_account_id,
            bank_name: merchant.bank_details.bank_name,
            account_name: merchant.bank_details.account_name,
            account_number: merchant.bank_details.account_number,
            reference_code: transaction_code(),
          });
          remittance = await remittance.save();
          await Transaction.updateMany({ _id: { $in: transaction_ids }}, { status: "closed", remittance_status: "closed" });
        } 
      }
    }

    const transfer = await stripe.transfers.create({
      amount: 1000,
      currency: "gbp",
      destination: "{{CONNECTED_STRIPE_ACCOUNT_ID}}",
    });
  } catch (err) {
    Logger.error(JSON.stringify(err));
    return { error: err.message }
  }
}

export const getStripeCustomer = async (req, res) => {
  try {
    const response = await customer_stripe_details(req.query.id.toString());
    return res.json(success("Success", response, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode))
  }
}
