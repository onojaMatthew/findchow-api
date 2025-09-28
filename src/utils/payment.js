import key from "../config/key";
import { error, success } from "../config/response";

const stripe = require("stripe")(key.STRIPE_KEY);

export const pay_with_stripe = async (amount, token, description) => {
  try {
    const charge = await stripe.charges.create({
      amount,
      currency: 'usd',
      source: token,
      description,
    });
    
    if (charge && charge.status === "succeeded") {
      return { data: charge }
    }
  } catch (err) {
    console.log(err.type, err)
    let message = err.message;
    if (err.type === 'StripeCardError') {
      message = err.message;
    }
    return { error: message}
  }
}

export const webhook = async () => {
  // app.post('/webhook', bodyParser.raw({type: 'application/json'}), (req, res) => {
  //   const sig = req.headers['stripe-signature'];
  //   let event;
  
  //   try {
  //     event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  //   } catch (err) {
  //     console.error('Error processing webhook:', err);
  //     res.status(400).send(`Webhook Error: ${err.message}`);
  //     return;
  //   }
  
  //   switch (event.type) {
  //     case 'payment_intent.succeeded':
  //       const paymentIntent = event.data.object;
  //       // Fulfill the order
  //       break;
  //     case 'payment_intent.payment_failed':
  //       const paymentFailedIntent = event.data.object;
  //       // Notify the customer that their payment has failed
  //       break;
  //     // Handle other event types as needed
  //     default:
  //       console.log(`Unhandled event type ${event.type}`);
  //   }
  
  //   res.status(200).end();
  // });
}

export const tokenization = async (req, res) => {
  try {
    const token = await stripe.tokens.create({
      card: {
        number: '5555555555554444',
        exp_month: 6,
        exp_year: 2024,
        cvc: '314',
      },
    });

    return res.json(success("Success", token, res.statusCode));
  } catch (err) {
    console.log(err.type)
    console.log(err.message)
    return res.status(500).json(error(err.message, res.statusCode));
  }
}