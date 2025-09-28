import { Router } from "express";
import { create, deleteVoucher, fetchActiveVouchers, fetchExpiredVouchers, fetchVoucher, fetchVouchers, updateVoucher } from "./voucher.controller";

const router = Router();

router.post("/create", create);
router.get("/list", fetchVouchers);
router.get("/active/list", fetchActiveVouchers);
router.get("/expired/list", fetchExpiredVouchers);
router.get("/details", fetchVoucher);
router.put("/update", updateVoucher);
router.delete("/delete", deleteVoucher);

export { router as VoucherRoutes }