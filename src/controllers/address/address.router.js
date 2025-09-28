import { Router } from "express";
import { verifyUser } from "../../middleware/auth"
import { createAddress, deleteAddress, deliveryAddressList } from "./address.controller";

const router = Router();

router.post("/create", createAddress);
router.get("/list", deliveryAddressList);
router.delete("/delete", verifyUser, deleteAddress)

export { router as deliveryAddressRoute };