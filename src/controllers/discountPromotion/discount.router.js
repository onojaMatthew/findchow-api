import { Router } from "express";
import { verifyUser } from "../../middleware/auth";
import { createDeliveryDiscount, createDiscount, delete_coupon, getDeliveryDiscount, getDiscount, getDiscounts, update_coupon, updateDeliveryDiscount } from "./discount.controller";

const router = Router();
const deliveryRouter = Router();

router.post("/create", verifyUser, createDiscount);
router.get("/list", verifyUser, getDiscounts);
router.get("/details", verifyUser, getDiscount);
router.put("/update", verifyUser, update_coupon);
router.delete("/delete", verifyUser, delete_coupon);


deliveryRouter.post("/create", verifyUser, createDeliveryDiscount);
deliveryRouter.put("/update", verifyUser, updateDeliveryDiscount);
deliveryRouter.get("/", verifyUser, getDeliveryDiscount);

export { router as DiscountRouter, deliveryRouter as DeliveryFeeDiscountRoutes };

