import sgMail from "@sendgrid/mail";
import { error, success } from "../../config/response";

import key from "../../config/key";

sgMail.setApiKey(key.SENDGRID_API_KEY);

export const createPartialRefund = async (req, res) => {
  const {
    refundAmount,
    refundRaison,
    refundRaisonDetails,
    orderId,
    restaurantName,
    restaurantPhone,
    buyerId,
    buyerEmail,
    buyerPhone,
  } = req.body;

  if (
    (!refundAmount ||
      !refundRaison ||
      !refundRaisonDetails ||
      !orderId ||
      !restaurantName ||
      !restaurantPhone ||
      !buyerId ||
      !buyerEmail,
    !buyerPhone)
  ) {
    return res.status(400).json({
      error:
        "All fields (refundAmount, refundRaison, refundRaisonDetails, orderId, restaurantName, restaurantPhone, buyerId, buyerEmail, buyerPhone) are required.",
    });
  }

  const formatOrder = (order) => {
    return Object.entries(order)
      .map(([key, value]) => `<li><strong>${key}:</strong> ${value}</li>`)
      .join("");
  };

  const msg = {
    to: "finance@findchow.co.uk",
    from: "info@findchow.co.uk",
    subject: "New Refund Request",
    html: `
      <ul>
        <li>${formatOrder(req.body)}</li>
      </ul>
    `,
  };

  try {
    await sgMail.send(msg);
    return res.json(
      success(
        "Success",
        { message: "Refund request sent successfully." },
        res.statusCode
      )
    );
  } catch (err) {
    console.error("SendGrid Error:", err.message);
    return res
      .status(500)
      .json(error("Internal Server Error: " + err.message, res.statusCode));
  }
};
