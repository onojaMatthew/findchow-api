import { Message, Topic } from "./messaging.schema";
import { error, success } from "../../config/response";
import { Logger } from "winston";
import { paginated_data } from "../../middleware/pagination";

export const createTopic = async (data) => {
  try {
    const itExists = await Topic.findOne({ topic: data.topic });
    if (itExists) return { error: "Topic already exists" };
    let newTopic = new Topic(data);
    newTopic = await newTopic.save();
    return { data: newTopic };
  } catch (err) {
    return { error: err.message }
  }
}

export const getTopics = async (req, res) => {
  try {
    const topics = await Topic.find({}).sort({ createdAt: -1 });
    return res.json(success("Success", topics, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Something went wrong. Please contact support", res.statusCode));
  }
}

export const getTopic = async (req, res) => {
  try {
    const { id } = req.query;
    const topic = await Topic.findById(req.query.id);
    if (!topic) return res.status(400).json(error(`No topic found with the id: ${id}` , res.statusCode));
    return res.json(success("Success", topic, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Something went wrong. Please contact support", res.statusCode));
  }
}

export const updateTopic = async (req, res) => {
  try {
    const { id } = req.query;
    const topic = await Topic.findByIdAndUpdate(req.query.id, req.body, { new: true });
    if (!topic) return res.status(400).json(error(`No topic found with the id: ${id}` , res.statusCode));
    return res.json(success("Success", topic, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Something went wrong. Please contact support", res.statusCode));
  }
}

export const deleteTopic = async (req, res) => {
  try {
    const { id } = req.query;
    const topic = await Topic.findByIdAndDelete(req.query.id);
    if (!topic) return res.status(400).json(error(`No topic found with the id: ${id}` , res.statusCode));
    return res.json(success("Success", topic, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Something went wrong. Please contact support", res.statusCode));
  }
}

export const createMessage = async (data) => {
  try {
    let message = new Message(data);
    await message.save();
    return { data: message }
  } catch (err) {
    Logger.error(JSON.stringify(err));
    return { error: "Error creating message" }
  }
}

export const getMessage = async (req, res) => {
  try {
    const message = await Message.findById(req.query.id);
    if (!message) return res.status(404).json(error("No records found", res.statusCode));
    return res.json(success("Success", message, res.statusCode));
  } catch (err) {
    Logger.error(JSON.stringify(err));
    return res.status(500).json(error("Internal Server Error", res.statusCode));
  }
}

export const getMessages = async (req, res) => {
  try {
    const message = await Message.find(req.query.id).select({ receivers: 0}).sort({ createdAt: -1 });
    if (!message) return res.status(404).json(error("No records found", res.statusCode));
    return res.json(success("Success", message, res.statusCode));
  } catch (err) {
    Logger.error(JSON.stringify(err));
    return res.status(500).json(error("Internal Server Error", res.statusCode));
  }
}

export const deleteMessage = async (req, res) => {
  try {
    const message = await Message.findByIdAndDelete(req.query.id);
    if (!message) return res.status(404).json(error("No records found", res.statusCode));
    return res.json(success("Success", message, res.statusCode));
  } catch (err) {
    Logger.error(JSON.stringify(err));
    return res.status(500).json(error("Internal Server Error", res.statusCode));
  }
}

export const findMessageByUserId = async (req, res) => {
  try {
    const { user_id } = req.query
    const message = await Message.findOne({ receivers: user_id }).exec();
    if (!message) return res.status(404).json(error("No records exists for this user", res.statusCode));
    return res.json(success("Success", message, res.statusCode));
  } catch (err) {
    console.error("Error finding message:", err);
    return res.status(500).json(error("Internal Server Error", res.statusCode));
  }
}

export const findMessagesByUserId = async (req, res) => {
  try {
    const { user_id, page, limit } = req.query
    const message = await Message.find({ receivers: user_id }).select({ receivers: 0 }).sort({ createdAt: -1 });
    const pageCount = page ? parseInt(page) : 1;
    const pageLimit = limit ? parseInt(limit) : 20;

    const result = paginated_data(message, pageCount, pageLimit);
    return res.json(success("Success", result, res.statusCode));
  } catch (err) {
    console.error("Error finding message:", err);
    return res.status(500).json(error("Internal Server Error", res.statusCode));
  }
}

export const findMessages = async (req, res) => {
  try {
    const { page, limit } = req.query
    const message = await Message.find({}).sort({ createdAt: -1 }).select({ receivers: 0 });
    const pageCount = page ? parseInt(page) : 1;
    const pageLimit = limit ? parseInt(limit) : 20;

    const result = paginated_data(message, pageCount, pageLimit);
    return res.json(success("Success", result, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Internal Server Error", res.statusCode));
  }
}