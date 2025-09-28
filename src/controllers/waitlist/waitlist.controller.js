import { WaitList } from "./waitlist.schema";
import { success, error } from "../../config/response";
import { dynamic_template_data } from "../../utils/template";
import { sendEmail } from "../../utils/mailer";
import { paginated_data } from "../../middleware/pagination";

export const createWaitlist = async (req, res) => {
  try {
    const data = req.body;
    const alreadyExists = await WaitList.findOne({ email: data.email});
    if (alreadyExists) return res.status(400).json(error("Email already taken", res.statusCode));
    let new_data = new WaitList({ name: data.name, email: data.email });
    new_data = await new_data.save();
    const rider_email_data = dynamic_template_data(
      {
        email: data.email, 
        template_id: "d-fd0dbad94e344409b0ecc14c1dc19e0b", 
        data: { 
          first_name: new_data.name
        }
      }
    );
    sendEmail(rider_email_data);
    return res.json(success("Success!!", new_data, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode));
  }
}

export const getlist = async (req, res) => {
  try {
    const { limit, page } = req.query;
    const list = await WaitList.find({});
    if (list.length === 0) return res.status(404).json(error("No records found for this request", res.statusCode));
    const result = paginated_data(list, +page, +limit)
    return res.json(success("Success", result, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode));
  }
}