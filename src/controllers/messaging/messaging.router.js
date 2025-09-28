import { Router } from "express";
import { 
  deleteMessage,
  deleteTopic,
  findMessageByUserId,
  findMessages,
  findMessagesByUserId,
  getMessage,
  getTopic,
  getTopics,
  updateTopic
} from "./messaging.controller";

const router = Router();

router.get("/list", getTopics);
router.get("/details", getTopic);
router.put("/update", updateTopic);
router.delete("/delete", deleteTopic);
router.get("/message", getMessage);
router.delete("/message/delete", deleteMessage);
router.get("/user/messages", findMessagesByUserId);
router.get("/user/message", findMessageByUserId);
router.get("/messages", findMessages);

export { router as TopicRouter }