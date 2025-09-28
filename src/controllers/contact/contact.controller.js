import { Contact } from "./contact.schema";
import { error, success } from "../../config/response";
import { paginated_data } from "../../middleware/pagination";

export const create_contact = async (req, res) => {
  try {
    let new_contact = new Contact(req.body);
    new_contact = await new_contact.save();
    return res.json(success("Success", new_contact, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Something went wrong. Please contact support for assistance", res.statusCode));
  }
}

export const contact_list = async (req, res) => {
  try {
    const { page, limit } = req.query;
    const list = await Contact.find({}).populate("business_category", "name image_url");
    const result = paginated_data(list, +page, +limit);
    return res.json(success("Success", result, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Something went wrong. Please contact support for assistance", res.statusCode));
  }
}

export const contact_details = async (req, res) => {
  try {
    const { id } = req.query;
    const contact = await Contact.findById({ _id: id }).populate("business_category", "name image_url");
    return res.json(success("Success", contact, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Something went wrong. Please contact support for assistance", res.statusCode));
  }
}

export const contact_search = async (req, res) => {
  try {
    const { search_term, page, limit  } = req.query;
    const contact = await Contact.find({ $match: [
      {
        full_name: {
          $regex: search_term,
          options: "i"
        }
      },
      {
        email: {
          $regex: search_term,
          options: "i"
        }
      },
      {
        phone: {
          $regex: search_term,
          options: "i"
        }
      },
      {
        business_category: {
          $regex: search_term,
          options: "i"
        }
      },
      {
        business_name: {
          $regex: search_term,
          options: "i"
        }
      },
      {
        city: {
          $regex: search_term,
          options: "i"
        }
      }
    ]}).populate("business_category", "name image_url");
    const result = paginated_data(contact, +page, +limit);
    return res.json(success("Success", result, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Something went wrong. Please contact support for assistance", res.statusCode));
  }
}