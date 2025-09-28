import { Router } from "express";
import { deliveryPrice, foodBowlDeliveryPrice, logisticsJob } from "./logistics.controller";

export const deliveryRouter = Router();

deliveryRouter.post("/price", deliveryPrice);
deliveryRouter.post("/request", logisticsJob);
deliveryRouter.post("/foodbowl/price", foodBowlDeliveryPrice);