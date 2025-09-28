import { error, success } from "../../config/response";
import { CustomerContact } from "./contact.schema";
import { pagination } from "../../middleware/pagination";


export const createContact = async (req, res) => {
  try {
    let new_contact = new CustomerContact(req.body);
    await new_contact.save();
    return res.json(success("Success", new_contact, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Internal Server Error. Please try again later", res.statusCode))
  }
}

export const contacts = async (req, res) => {
  try {
    const { limit, offset } = pagination(req.query);
    const contacts = await CustomerContact.paginate({}, {limit, offset, sort: { createdAt: -1 }})
    return res.json(success("Success", contacts, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Internal Server Error. Please try again later", res.statusCode))
  }
}

export const contact = async (req, res) => {
  try {
    const contact = await CustomerContact.findById(req.query.id);
    if (!contact) return res.status(400).json(error("No records found", res.statusCode));
    return res.json(success("Success", contact, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Internal Server Error. Please try again later", res.statusCode))
  }
}

export const updateStatus = async (req, res) => {
  try {
    const contact = await CustomerContact.findByIdAndUpdate(req.query.id, req.body, { new: true });
    if (!contact) return res.status(400).json(error("No records found", res.statusCode));
    return res.json(success("Success", contact, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Internal Server Error. Please try again later", res.statusCode))
  }
}