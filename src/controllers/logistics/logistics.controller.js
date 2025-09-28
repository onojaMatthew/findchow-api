
import axios from "axios";
import { error, success } from "../../config/response";
import Logger from "../../utils/logger";
import { Cart } from "../cart/cart.schema";
import { ServiceCharge } from "../service_charge/service.schma";
import { User } from "../../controllers/users/users.schema";
import { Food } from "../../controllers/foods/food.schema";
import { Order, PaymentIntent } from "../../controllers/order/order.schema";
import { Merchant } from "../../controllers/merchant/merchant.schema";
import { Delivery } from "./logistics.schema";
import { pagination } from "../../middleware/pagination";
import { GroceryItem } from "../../controllers/groceryItem/item.schema";
import { valid_coupon, validate_coupon, verify_coupon_usage } from "../../controllers/discountPromotion/discount.controller";
import { Voucher } from "../voucher/voucher.schema";
import { DeliveryFeeDiscount } from "../discountPromotion/discount.schema";


export const deliveryPrice = async (req, res) => {
  try {
    let pickups = [];
    const { cart_id, user_address, promo_code, device_id, email, voucher } = req.body;
    let couponUsed = false;
    let isValidCoupon;
    let deliveryFeediscount
    if (promo_code) {
      deliveryFeediscount = await DeliveryFeeDiscount.findOne({ code: promo_code.toUpperCase(), expiryDate: { $gte: new Date() } });
    }
    let user = await User.findOne({ email: req.body.email }).populate("voucher").populate("discount");
    if (!user) return res.status(404).json(error("User account not found.", res.statusCode));
    user.device_id = device_id;
    await user.save();
    const made_first_order = user && user.made_first_order;
    const discount_code = user && user.discount && user.discount.code;
    if (discount_code || promo_code) {
      couponUsed = discount_code ? await verify_coupon_usage({ email, coupon: discount_code }) : await verify_coupon_usage({ email, coupon: promo_code });
      isValidCoupon = discount_code ? await validate_coupon(discount_code) : await validate_coupon(promo_code);
      if (couponUsed) return res.status(400).json(error("You have used this coupon", res.statusCode));
    }
    
    const cart = await Cart.findById({ _id: cart_id });
    if (!cart) return res.status(400).json(error("Cart does not exist", res.statusCode));
    
    const service_fee = await ServiceCharge.find({});
    const merchant_service_fee = service_fee.length > 0 ? service_fee.find(fee => fee.service_name === "merchant") : null;
    const customer_service_fee = service_fee.length > 0 ? service_fee.find(fee => fee.service_name === "customer") : null;
    const srv_fee = Number(customer_service_fee && customer_service_fee.service_fee/100) * cart.totalCost;
    const m_srv_fee = Number(merchant_service_fee && merchant_service_fee.service_fee/100) * cart.totalCost;
    const merchants = cart && cart.merchants;
    const merchant_id = merchants && merchants[0] && merchants[0].merchant_id;
    const merchant_store = await Merchant.findById(merchant_id);
    if (merchant_store && merchant_store.status === "closed") return res.status(400).json(error("Store is already closed for today.", res.statusCode));
    let response;
    const merchant = merchants && merchants[0];
    if (merchant && merchant.items && merchant.items.length > 0) {
      const address = merchant && merchant.address && merchant.address.line_1;
      const code = merchant && merchant.address && merchant.address.post_code;
      const country = merchant && merchant.address && merchant.address.country;
      const sender_address = `${address}, ${country} ${code}`
      const items = merchant.items;
      for (let item of items) {
        let food = await Food.findById({ _id: item.foodId });
        if (!food) food = await GroceryItem.findById({ _id: item.foodId });
        if (food && food.published === false) return res.status(400).json(error(`${food.name} is out of stock`, res.statusCode));
      }
      merchant.items.map(async (item) => {
        pickups.push({
          package_name: item.name,
          package_description: item && item.description,
          package_image: item && item.image,
          contact: {
            firstname: merchant && merchant.first_name,
            lastname: merchant && merchant.last_name,
            phone: merchant && merchant.phone_number,
            email: merchant && merchant.email,
          }
        });
      });

      const dropoff = {
        receiver_address: user_address,
        receiver_first_name: `${user && user.full_name && user.full_name.split(" ")[0]}`,
        receiver_last_name: `${user && user.full_name && user.full_name.split(" ")[1]}`,
        receiver_phone: `${user && user.phone}`,
        receiver_email: `${user && user.email}`,
      }// rider-sandbox.findchow.co.uk
      const payload = { receiver_address: user_address, sender_address: sender_address, pickups, dropoff }
      response = await axios.post(`https://rider-sandbox.findchow.co.uk/api/jobs/shipping/price`, payload);
    } else {
      return res.status(400).json(error("Your cart has no item(s). Please add items to cart to continue", res.statusCode));
    }
    const resp = response && response.data;
    if (resp && resp.error === true) return res.status(400).json(error("Request failed. Please try again after some times", res.statusCode));
    const delivery_fee = resp.results && resp.results.shipping_fee;
    const weather = resp.results && resp.results.weather;
    const expected_delivery_time = resp.results && resp.results.expected_delivery_time;
    let discount_amount = 0;
    if (isValidCoupon && couponUsed === false) {
      const { data: { percentage, city, isGeneral, amount } } = discount_code ? await valid_coupon(discount_code) : await valid_coupon(promo_code);
      let sub_total = Number(cart && cart.totalCost.toFixed(2));
      if (!isGeneral) {
        const isCity = user_address && user_address.toLowerCase().includes(city.toLowerCase());
        if (!isCity) return res.status(400).json(error("You're not eligible to use the promo code", res.statusCode));
        discount_amount = amount ? amount : +percentage/100 * sub_total;
      } else {
        discount_amount = amount ? amount : +percentage/100 * sub_total;
      }
    }
    
    const cost = cart && cart.totalCost;
    const totalCost = cost + srv_fee;
    
    const returningUserDeliveryDiscountConditions = made_first_order && +cost >= 20;
    const newUserDeliveryDiscountConditions = !made_first_order && +cost >= 15;
    const deliveryDiscountCond = deliveryFeediscount && (returningUserDeliveryDiscountConditions || newUserDeliveryDiscountConditions);
    const commission = Number(m_srv_fee) + Number(srv_fee) + Number(deliveryDiscountCond ? 0 : delivery_fee);
    const now = new Date();
    const user_voucher = await Voucher.findOne({ code: voucher});
    if (voucher && !user_voucher) return res.status(404).json(error("Voucher not found", res.statusCode));
    if (voucher) {
      if (now > new Date(user_voucher && user_voucher.expiryDate)) return res.status(400).json(error(`Your voucher code has expired since ${user_voucher && user_voucher.expiryDate}`, res.statusCode));
    }
    const voucher_balance = user_voucher ? user_voucher.balance : 0
    const grand_total = (totalCost + (deliveryDiscountCond ? 0 : delivery_fee)) - (discount_amount + voucher_balance);
    const response_data = {
      delivery_fee: deliveryDiscountCond ? parseFloat("0.00") : delivery_fee,
      service_fee: +(srv_fee.toFixed(2)),
      discount: +(discount_amount.toFixed(2)),
      subtotal: Number(cost.toFixed(2)),
      commission: commission > 0 ? +(commission.toFixed(2)) : 0,
      actual_cost: Number(cart && cart.totalCost.toFixed(2)),
      grand_total,
      voucher_balance: user_voucher && user_voucher.balance,
      weather,
      expected_delivery_time,
    }

    let paymentIntent = await PaymentIntent.findOne({ email })

    if (paymentIntent) {
      paymentIntent.amount = response_data && response_data.grand_total,
      paymentIntent.commission = response_data && response_data.commission,
      paymentIntent.paid = false;
      paymentIntent.lastRequest = new Date();
      paymentIntent.delivery_fee = delivery_fee;
      paymentIntent.deliveryFeeDiscount = deliveryDiscountCond ? true : false;
      await paymentIntent.save();
    } else {
      let newPaymentIntent = new PaymentIntent({ 
        amount: response_data.grand_total, 
        commission: response_data.commission, 
        email, paid: false,
        delivery_fee,
        deliveryFeeDiscount: deliveryDiscountCond ? true : false
      });
      await newPaymentIntent.save();
    }
    return res.json(success("Success", response_data, res.statusCode));
  } catch (err) {
    console.log(err)
    Logger.error(`LOGISTICS PRICE ERROR LOGS: ${err}`);
    return res.status(500).json(error(err.message, res.statusCode));
  }
}

export const foodBowlDeliveryPrice = async (req, res) => {
  try {
    const { cart_id, user_address, promo_code, device_id, email, voucher } = req.body;
    let couponUsed = false;
    let isValidCoupon;
    let user = await User.findOne({ email: req.body.email }).populate("voucher").populate("discount");
    
    if (!user) return res.status(404).json(error("User account not found.", res.statusCode));
    user.device_id = device_id;
    await user.save();
    const discount_code = user && user.discount && user.discount.code;
    if (discount_code || promo_code) {
      couponUsed = discount_code ? await verify_coupon_usage({ email, coupon: discount_code }) : await verify_coupon_usage({ email, coupon: promo_code });
      isValidCoupon = discount_code ? await validate_coupon(discount_code) : await validate_coupon(promo_code);
      if (couponUsed) return res.status(400).json(error("You have used this coupon", res.statusCode));
    }
    
    const cart = await Cart.findById({ _id: cart_id });
    if (!cart) return res.status(400).json(error("Cart does not exist", res.statusCode));
    
    const service_fee = await ServiceCharge.find({});
    const merchant_service_fee = service_fee.length > 0 ? service_fee.find(fee => fee.service_name === "merchant") : null;
    const customer_service_fee = service_fee.length > 0 ? service_fee.find(fee => fee.service_name === "customer") : null;
    const srv_fee = Number(customer_service_fee && customer_service_fee.service_fee/100) * cart.totalCost;
    const m_srv_fee = Number(merchant_service_fee && merchant_service_fee.service_fee/100) * cart.totalCost;
    const merchants = cart && cart.merchants;
    const merchant_id = merchants && merchants[0] && merchants[0].merchant_id;
    const merchant_store = await Merchant.findById(merchant_id);
    if (merchant_store && merchant_store.status === "closed") return res.status(400).json(error("Store is already closed for today.", res.statusCode));
    
    let discount_amount = 0;
    if (isValidCoupon && couponUsed === false) {
      const { data: { percentage, city, isGeneral, amount } } = discount_code ? await valid_coupon(discount_code) : await valid_coupon(promo_code);
      let sub_total = Number(cart && cart.totalCost.toFixed(2));
      if (!isGeneral) {
        const isCity = user_address && user_address.toLowerCase().includes(city.toLowerCase());
        if (!isCity) return res.status(400).json(error("You're not eligible to use the promo code", res.statusCode));
        discount_amount = amount ? amount : +percentage/100 * sub_total;
      } else {
        discount_amount = amount ? amount : +percentage/100 * sub_total;
      }
    }
    
    const cost = cart && cart.totalCost;
    const totalCost = cost + srv_fee;
    
    const commission = Number(m_srv_fee) + Number(srv_fee);
    const now = new Date();
    const user_voucher = await Voucher.findOne({ code: voucher});
    if (voucher && !user_voucher) return res.status(404).json(error("Voucher not found", res.statusCode));
    if (voucher) {
      if (now > new Date(user_voucher && user_voucher.expiryDate)) return res.status(400).json(error(`Your voucher code has expired since ${user_voucher && user_voucher.expiryDate}`, res.statusCode));
    }
    const voucher_balance = user_voucher ? user_voucher.balance : 0
    const grand_total = totalCost - (discount_amount + voucher_balance);
    const response_data = {
      service_fee: +(srv_fee.toFixed(2)),
      discount: +(discount_amount.toFixed(2)),
      subtotal: Number(cost.toFixed(2)),
      commission: commission > 0 ? +(commission.toFixed(2)) : 0,
      actual_cost: Number(cart && cart.totalCost.toFixed(2)),
      grand_total,
      voucher_balance: user_voucher && user_voucher.balance,
    }

    let paymentIntent = await PaymentIntent.findOne({ email })
    
    if (paymentIntent) {
      paymentIntent.amount = response_data && response_data.grand_total,
      paymentIntent.commission = response_data && response_data.commission,
      paymentIntent.paid = false;
      paymentIntent.lastRequest = new Date();
      await paymentIntent.save();
    } else {
      let newPaymentIntent = new PaymentIntent({
        amount: response_data.grand_total,
        commission: response_data.commission,
        email,
        paid: false,
      });
      await newPaymentIntent.save();
    }
    return res.json(success("Success", response_data, res.statusCode));
  } catch (err) {
    Logger.error(`LOGISTICS PRICE ERROR LOGS: ${err}`);
    return res.status(500).json(error(err.message, res.statusCode));
  }
}

export const logisticsJob = async (data) => {
  try {
    let pickups = [];
    let groceryItem;
    const order = await Order.findById(data).populate("items.extras");
    if (!order) return { errorResp: "Order does not exist" };
    const user = await User.findById(order && order.userId);
    if (!user) return { errorResp: "User not found" };
    const merchant = await Merchant.findById(order && order.items && order.items[0] && order.items[0].restaurantId);
    if (!merchant) return { errorResp: "We could not find a restaurant for pickup" };
    const food_id = order && order.items && order.items[0] && order.items[0].foodId;
    const food = await Food.findById({ _id: food_id }).select("estimatedPrepTime -_id");
    if (!food) {
      groceryItem = await GroceryItem.findById(food_id)
    }
    const address = merchant && merchant.address && merchant.address.line_1;
    const code = merchant && merchant.address && merchant.address.post_code;
    const country = merchant && merchant.address && merchant.address.country;
    
    order && order.items && order.items.map((item) => {
      const orderExtras = item.extras.map((extra) => {
        return {
          name: extra.extraName,
          price: extra.price
        }
      })
      pickups.push({
        package_name: item.name,
        package_description: item.description,
        package_image: food ? food.image_url : groceryItem && groceryItem.image,
        extras: orderExtras,
      })
    });
    const dropoff = {
      receiver_address: order && order.deliveryAddress,
      receiver_first_name: `${user && user.full_name && user.full_name.split(" ")[0]}`,
      receiver_last_name: `${user && user.full_name && user.full_name.split(" ")[1]}`,
      receiver_phone: `${user && user.phone}`,
      receiver_email: `${user && user.email}`,
      lat: order && order.lat,
      long: order && order.long,
    }

    const job_data = {
      comment: order.note,
      pickups,
      dropoff,
      order_reference: order.reference_code,
      sender: {
        sender_address: `${address}, ${country} ${code}`,
        sender_name: merchant && merchant.restuarant_name,
        sender_phone: merchant && merchant.phone_number,
        sender_email: merchant && merchant.email,
      }
    } // rider-sandbox.findchow.co.uk
    let response = await axios.post(`https://rider-sandbox.findchow.co.uk/api/jobs/shipping/job`, job_data);
    response = await response.data;
    Logger.info(`DELIVERY CREATION INFO LOGS: ${response}`);
    
    if (response && response.error) return { errorResp: response.message };

    let new_delivery = new Delivery({
      pickups,
      dropoff,
      order_id: order && order._id,
      delivery_id: response && response.id
    });

    await new_delivery.save();
    return { deliveryResp: response };
  } catch (err) {
    Logger.info(`DELIVERY CREATION ERROR LOGS: ${err}`);
    return { errorResp: err };
  }
}

export const deliveries = async (req, res) => {
  try {
    const { limit, offset } = pagination(req.query);
    const deliveries = await Delivery.paginate({}, { limit, offset, sort: { createdAt: -1 }});
    return res.json(success("Success", deliveries, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Internal Server Error. Please contact support for help", res.statusCode));
  }
}
