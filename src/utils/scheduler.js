import job from "node-cron";

import { Merchant } from "../controllers/merchant/merchant.schema";
import { Food } from "../controllers/foods/food.schema";
import {
  deleteFirestoreData,
  send_notification_for_order,
} from "../controllers/notification/notification.controller";
import { Order } from "../controllers/order/order.schema";
import { create_remittance } from "../controllers/remittance/remittance.controller";
import { Transaction } from "../controllers/transaction/transaction.schema";
import { User } from "../controllers/users/users.schema";
import Logger from "./logger";
import { sendEmail } from "./mailer";
import { dynamic_template_data } from "./template";
import { day_of_the_week } from "./util";
import Stripe from "stripe";
import key from "../config/key";

const stripe = new Stripe(key.STRIPE_KEY, { apiVersion: "2022-11-15" });

export const scheduler = () => {
  try {
    job.schedule("*/5 * * * *", async () => {
      const pending_orders = await Order.find({ payment_status: "pending" });
      for (let order of pending_orders) {
        const user_address = await User.findById(order.userId).select(
          "address -_id full_name email"
        );
        const { device_token, first_name, last_name, phone_number } =
          await Merchant.findById(order.restaurantId);
        const payment_intent = await stripe.paymentIntents.retrieve(
          order.payment_token
        );
        // const payment_intent = await WebhookModel.findOne({ payment_intent: order.payment_token, event: "payment_intent" });
        if (
          payment_intent &&
          payment_intent.status.toLowerCase() === "succeeded"
        ) {
          order.payment_status = "successful";
          await order.save();
          const notification_data = {
            title: `New order request from ${user_address.full_name}`,
            message:
              "A new order has just arrived for you. View the ordered items and get them ready for pickup",
            receiver: {
              user_id: order.restaurantId,
              first_name,
              last_name,
              phone_number,
            },
            notification_id: 1,
            device_token: device_token,
          };
          send_notification_for_order(notification_data);

          const customer_email_data = dynamic_template_data({
            email: user_address.email,
            template_id: "d-f628cd47cf8f46f19778d4ee932d2645",
            data: {
              order_id: order && order.reference_code,
              first_name:
                user_address &&
                user_address.full_name &&
                user_address.full_name.split(" ")[0],
              last_name:
                user_address &&
                user_address.full_name &&
                user_address.full_name.split(" ")[1],
              service_fee: order && order.serviceFee,
              sub_total: order && order.subtotal,
              delivery_fee: order && order.deliveryFee,
              customer_address: order && order.deliveryAddress,
              delivery_time: order && order.estimatedDeliveryTime,
              order_details: order && order.items[0].name,
              total_price: order && order.grand_total,
            },
          });
          sendEmail(customer_email_data);
        } else {
          order.payment_status = "failed";
          await order.save();
          const name = user_address.full_name.split(" ")[0];
          const email = user_address.email;
          const mail_data = dynamic_template_data({
            email,
            template_id: "d-57d2fb93d7df4d9e8fc07828f091a807",
            data: { first_name: name, order_number: order.reference_code },
          });
          sendEmail(mail_data);
        }
      }
    });

    // Create transaction record Scheduler
    job.schedule("*/10 * * * *", async () => {
      let orders = await Order.find({ transaction_created: false });
      if (orders && orders.length > 0) {
        for (let order of orders) {
          const merchant = order.restaurantId;
          const customer = order.userId;
          const amount = order.subtotal;
          const order_reference = order.reference_code;
          const payment_status =
            order.payment_status === "successful" ? true : false;
          const order_id = order._id;
          const transactionExists = await Transaction.findOne({ order_id });
          if (!transactionExists) {
            let trans = new Transaction();
            trans.merchant = merchant;
            trans.customer = customer;
            trans.amount = amount;
            trans.order_reference = order_reference;
            trans.payment_status = payment_status;
            trans.order_id = order_id;
            trans.save();
            order.transaction_created = true;
            await order.save();
          }
        }
      }
    });

    // Update transaction payment status
    job.schedule("*/10 * * * *", async () => {
      let orders = await Order.find({
        status: "delivered",
        transaction_created: false,
      });
      if (orders && orders.length > 0) {
        for (let order of orders) {
          let transactionExists = await Transaction.findOne({
            order_id: order._id,
          });
          if (transactionExists && transactionExists.payment_status === false) {
            transactionExists.payment_status = true;
            transactionExists.save();
          }
        }
      }
    });

    // Merchant auto-remittance and stuart log in job
    job.schedule("*/7 * * * 5", async () => {
      create_remittance();
    });

    // Setting merchants' store status to open
    job.schedule("*/10 * * * *", async () => {
      let merchants = await Merchant.find({ status: "closed" });
      if (merchants && merchants.length > 0) {
        for (let merchant of merchants) {
          const days_of_operations = merchant && merchant.open_close_time;
          const now = new Date();
          const current_day = days_of_operations.find(
            (day) =>
              day.day.toString().toLowerCase() ===
              day_of_the_week().toString().toLowerCase()
          );
          if (
            current_day &&
            +current_day.opening_time.split(":")[0] == now.getHours() &&
            +current_day.opening_time.split(":")[1] <= now.getMinutes() &&
            current_day.status === "open"
          ) {
            merchant.status = "open";
            merchant.manually_closed = false;
            await merchant.save();
          }
        }
      }
    });

    // Setting merchants' store status to closed
    job.schedule("*/20 * * * * *", async () => {
      let merchants = await Merchant.find({ status: "open" });
      if (merchants && merchants.length > 0) {
        for (let merchant of merchants) {
          const days_of_operations = merchant && merchant.open_close_time;
          const now = new Date();
          const current_day = days_of_operations.find(
            (day) =>
              day.day.toString().toLowerCase() ===
              day_of_the_week().toString().toLowerCase()
          );
          if (
            current_day &&
            +current_day.closing_time.split(":")[0] == now.getHours() &&
            +current_day.closing_time.split(":")[1] <= now.getMinutes() &&
            current_day.status === "open"
          ) {
            merchant.status = "closed";
            await merchant.save();
          }
        }
      }
    });

    // Schedule the task to run every day at 12:00 AM
    job.schedule("0 0 * * *", async () => {
      const now = new Date();

      // Get the first hour of today (12:00 AM)
      let firstHour = new Date(now);
      firstHour.setHours(0, 0, 0, 0); // Set to 12:00 AM (midnight)

      // Get the last hour of today (11:59 PM)
      let lastHour = new Date(now);
      lastHour.setHours(23, 59, 59, 999);
      const orders = await Order.find({
        status: "delivered",
        createdAt: { $gte: firstHour, $lte: lastHour },
      });
      if (orders && orders.length > 0) {
        for (let order of orders) {
          deleteFirestoreData({ orderId: order._id });
        }
      }
      // Your task logic here
    });

    const parseTime = (timeStr) => {
      // Converts "20 min" or "30min" => 20
      const match = timeStr.match(/(\d+)/);
      return match ? parseInt(match[1], 10) : null;
    };

    const formatRange = (min, max) => {
      if (min === max) return `${min} min`;
      return `${min} min - ${max} min`;
    };

    const updateMerchantDeliveryTimes = async () => {
      const merchants = await Merchant.find();

      for (const merchant of merchants) {
        const foods = await Food.find({
          restaurant: merchant._id,
          estimatedPrepTime: { $ne: null },
        });

        const prepTimes = foods
          .map((food) => parseTime(food.estimatedPrepTime))
          .filter((time) => typeof time === "number");

        if (prepTimes.length > 0) {
          const minTime = Math.min(...prepTimes);
          const maxTime = Math.max(...prepTimes);
          const deliveryRange = formatRange(minTime, maxTime);

          await Merchant.findByIdAndUpdate(merchant._id, {
            delivery_time_range: deliveryRange,
          });
        }
      }

      console.log("Merchant delivery_time_range fields updated.");
    };

    // Schedule: Run every 30 mim
    job.schedule("*/30 * * * *", async () => {
      try {
        console.log("Running delivery time updater job...");
        await updateMerchantDeliveryTimes();
      } catch (err) {
        console.error("Error running cron job:", err);
      }
    });
  } catch (err) {
    Logger.error(err.message);
  }
};
