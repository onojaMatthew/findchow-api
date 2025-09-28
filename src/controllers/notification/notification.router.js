import { Router } from 'express';

import { verifyUser } from '../../middleware/auth';
import {
  deleteNotification,
  getFireStoreData,
  notification_list,
  notify_all_user,
  notify_one_user,
  send_message_to_topic,
  send_message_through_Portal,
  subscribe_to_messaging,
  update_status,
  update_status_by_orderId,
  emailInputNotification,
} from "./notification.controller";

const router = Router();

router.get("/list", notification_list);
router.delete("/delete", deleteNotification);
router.put("/update", verifyUser, update_status);
router.put("/update-by-order-id", verifyUser, update_status_by_orderId);
router.put("/notify-one-user", verifyUser, notify_one_user);
router.put("/notify-all-user", verifyUser, notify_all_user);
router.post("/subscribe-to-topic", subscribe_to_messaging);
router.post("/send-message-to-topic", send_message_to_topic)
router.post("/send-message-to-through-portal", send_message_through_Portal);
router.post("/notification-with-email", emailInputNotification);

export { router as notificationRoutes }