import { Transaction } from "./transaction.schema";
import { success, error } from "../../config/response";
import Stripe from 'stripe';
import { pagination } from "../../middleware/pagination";
import key from "../../config/key";
import Logger from "../../utils/logger";
const stripe = new Stripe(key.STRIPE_KEY, { "apiVersion": "2022-11-15" });
const webhookSecret = key.STRIPE_WEBHOOK_SECRET;

export const transaction_list = async (req, res) => {
  try {
    const { offset, limit } = pagination(req.query);
    const trans = await Transaction.paginate({}, { offset, limit, populate: ["customer"], sort: { createdAt: -1 }});
    return res.json(success("Success", trans, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Some went wrong. Please try again or contact our support", res.statusCode));
  }
}

export const merchant_transactions = async (req, res) => {
  try {
    const { offset, limit } = pagination(req.query);
    const trans = await Transaction.paginate({ 
      merchant: req.query.merchant_id 
    }, 
    { offset, limit, 
      populate: [
          {
            path: "customer"
          },
          {
            path: "order_id"
          },
          {
          path : 'merchant',
          populate : {
            path : 'food_category'
          }
        }
      ],
      sort: { createdAt: -1 }});
    return res.json(success("Success", trans, res.statusCode));
  } catch (err) {
    Logger.error(JSON.stringify(err));
    return res.status(500).json(error("Some went wrong. Please try again or contact our support", res.statusCode));
  }
}

// export const stripe_webhook = async (req, res) => {
  
//   const sig = req.headers['stripe-signature'];
//   let event;

//   try {
//     // event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
//     event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
//   } catch (err) {
//     Logger.error(JSON.stringify(err));
//     return res.status(400).send(`Webhook Error: ${err.message}`);
//   }

//   if (event.type === 'payment_intent.succeeded') {
//     const stripeObject = event.data
//       .object;
//     const data = {
//       event: stripeObject && stripeObject.object,
//       status: stripeObject && stripeObject.status,
//       amount: stripeObject && stripeObject.amount,
//       payment_intent: stripeObject && stripeObject.id,
//       payment_method: stripeObject && stripeObject.payment_method,
//       receipt_email: stripeObject && stripeObject.receipt_email,
//       currency: stripeObject && stripeObject.currency,
//       created_at: stripeObject && stripeObject.created && new Date(stripeObject.created),
//       description: stripeObject && stripeObject.description,
//       latest_charge: stripeObject && stripeObject.latest_charge,
//       livemode: stripeObject && stripeObject.livemode,
//       payment_method_type: stripeObject && stripeObject.payment_method_types && stripeObject.payment_method_types[0], 
//     }
//     let webhook_data = new WebhookModel(data);
//     webhook_data = await webhook_data.save();
//   } else if (event.type === 'payment_intent.payment_failed') {
    
//     const charge = event.data.object;
//     const data = {
//       event: charge && charge.object,
//       status: charge && charge.status,
//       amount: charge && charge.amount,
//       payment_method: charge && charge.payment_method,
//       receipt_email: charge && charge.receipt_email,
//       currency: charge && charge.currency,
//       created_at: charge && charge.created && new Date(charge.created),
//       description: charge && charge.description,
//       latest_charge: charge && charge.id,
//       livemode: charge && charge.livemode,
//       message: charge.last_payment_error && charge.last_payment_error.message
//     }
//     let webhook_data = new WebhookModel(data);
//     webhook_data = await webhook_data.save();
//   } else {
//     Logger.error(`🤷‍♀️ Unhandled event type: ${JSON.stringify(event.type)}`);
//   }
//   res.json({ received: true });
// }