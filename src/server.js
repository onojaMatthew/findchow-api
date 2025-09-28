import { createServer } from "http";
import express from "express";
import { Server } from 'socket.io';
import Redis from "ioredis";
import basicAuth from "express-basic-auth";
import morganMiddleware from "./config/morganMiddleware";
import logger from "./observability/logger";
import { observeRequest, metricsRegistry } from "./observability/metrics";
import Logger from "./utils/logger";
import { db } from "./config/db";
import swaggerUi from "swagger-ui-express";
import helmet from "helmet";
import compression from "compression";
import router from "./controllers/index";
import "passport";
import YAML from "yamljs";
import { scheduler } from "./utils/scheduler";
import { Order } from "./controllers/order/order.schema";
import { Notification } from "./controllers/notification/notification.schema";
import { Merchant } from "./controllers/merchant/merchant.schema";
import { socket_notification_list } from "./controllers/notification/notification.controller";
import cors from "cors"
import {
  socketRestaurantOrderList,
  socket_merchant_dashboard_overview,
} from "./controllers/order/order.controller";
import path from "path";
import cookieParser from "cookie-parser";
require("events").EventEmitter.defaultMaxListeners = 1000;

const swaggerJSDoc = YAML.load(path.join(__dirname, "../api.yml"));
const app = express();

app.use(morganMiddleware);
app.use(helmet())
app.use(compression())
app.use(cors());
app.use(cookieParser());

const httpServer = createServer(app);
const io = new Server(httpServer, { cors: { origin: "*" } });
const port = process.env.PORT || 8080;

const redisClient = new Redis({
  host: process.env.REDIS_HOST,
  port: process.env.REDIS_PORT,
});

redisClient.on("error", (err) => {
  Logger.error("Redis Error:", err);
});

redisClient.on("connect", () => Logger.log("info", "Connected to Redis"));

const limiterOptions = {
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 200, // Max requests per window
};

function job_runner() {
  try {
    db();
    scheduler();
  } catch (err) {
    Logger.error(err.message);
  }
}
app.set("socket", io);
app.set("redis", redisClient);

// app.use((req, res, next) => {
//   res.setHeader("Access-Control-Allow-Origin", "*");
//   res.setHeader(
//     "Access-Control-Allow-Headers",
//     "Content-Type, Authorization, Accept"
//   );
//   res.setHeader(
//     "Access-Control-Allow-Methods",
//     "GET, POST, PUT, DELETE, PATCH, OPTIONS"
//   );
//   res.setHeader("Cache-Control", "no-cache");
//   next();
// });

app.use((req, res, next) => {
  if (req.originalUrl === "/api/transaction/payment/webhook") {
    next();
  } else {
    express.json()(req, res, next);
  }
});
app.get("/health", (req, res) => {
  res.send("Status Ok!!!!!!");
});
app.use(
  "/api_docs",
  basicAuth({ users: { police_dog: "big_padlockee" }, challenge: true }),
  swaggerUi.serve,
  swaggerUi.setup(swaggerJSDoc)
);

router(app);

io.on("connection", (socket) => {
  socket.on("order-update", async (data) => {
    if (!data) socket.emit("on-error", { message: "Order ID is required" });
    const order = await Order.findById(data.id).select({
      status: 1,
      status_time_tracker: 1,
    });
    if (order) {
      socket.emit("order-details", order);
    } else {
      socket.emit("order-details", { message: "Order not found" });
    }
  });
  socket.on("notification-request", async (data) => {
    const notifications = await Notification.find({
      "receiver.user_id": data.id,
      status: "new",
    });
    if (notifications && notifications.length > 0)
      socket.emit("notification-list", notifications);
    else
      socket.emit("notification-error", {
        message: "Notification records is empty",
      });
  });

  socket.on("notifications", async (payload) => {
    const { data, error } = await socket_notification_list(payload);
    if (data && data.length > 0) socket.emit("merchant-notifications", data);
    else socket.emit("error", { message: "Notification record is empty" });
    if (error) socket.emit("error", { message: error });
  });

  socket.on("merchant-orders", async (payload) => {
    const { data, error } = await socketRestaurantOrderList(payload);
    if (data && data.length > 0) socket.emit("order-list", data);
    else socket.emit("error", { message: "Order record is empty" });
    if (error) socket.emit("error", { message: error });
  });

  socket.on("get-overview", async (payload) => {
    const { data, error } = await socket_merchant_dashboard_overview(payload);
    if (data) socket.emit("order-overview", data);
    else socket.emit("error", { message: "Request failed." });
    if (error) socket.emit("error", { message: error });
  });

  socket.on("store-status", async (data) => {
    if (!data) socket.emit("on-error", { message: "Store ID is required" });
    const store = await Merchant.findById(data.id);
    socket.emit("store-details", store);
  });
  socket.on("disconnect", async () => {
    socket.disconnect(true);
  });
});

httpServer.listen(port, () => {
  job_runner();
  Logger.log("info", `Server is up and running at port ${port}`);
});

export { redisClient };
export default app;


// briuLHh93GwfDGwvSn98bqPRSnhAj-jMy-wdmoJw recovery
