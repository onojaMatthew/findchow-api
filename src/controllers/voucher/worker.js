import { parentPort } from "worker_threads"; 
import { Voucher } from "./voucher.schema";
import { User } from "../../controllers/users/users.schema";
import { codeGenerator } from "utils/code_gen";

const voucherHandler = async (data) => {
  const { emails, amount, expiryDate } = data;
  try {
    let invalid_emails = [];
    for (let email of emails) {
      let user = await User.findOne({ email });
      if (!user) {
        invalid_emails.push(email)
        continue;
      }
      const userId = user && user._id;
      let isValidVoucher = await Voucher.findOne({ userId });
      if (isValidVoucher && (isValidVoucher.expiryDate > new Date())){ 
        
        // return res.status(400).json(error("There is an active voucher on this account.", res.statusCode));
        // To be handled with email messages
      } else if (isValidVoucher && (isValidVoucher.expiryDate < new Date())) {
        isValidVoucher.code = codeGenerator();
        isValidVoucher.expiryDate = expiryDate;
        isValidVoucher.amount = amount;
        isValidVoucher.balance = amount;
        isValidVoucher.createdAt = new Date();
        await isValidVoucher.save();
      }
      let newVoucher = new Voucher({ amount, balance: amount, name, userId, expiryDate });
      await newVoucher.save();
      await User.findByIdAndUpdate(userId, { $set: { voucher: newVoucher._id }}, { new: true });
      // return res.json(success("Success", newVoucher, res.statusCode));
    }

    if (invalid_emails.length > 0) {
      return {
        emails: invalid_emails
      }
    } else { 
      return { message: "Voucher created successfully" }
    }
  } catch (error) {
    
  }
}

parentPort.on("message", (data) => {
  const result = voucherHandler(data);
  parentPort.postMessage(result)
});