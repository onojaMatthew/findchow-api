import { Router } from "express";
import { verifyUser } from "../../middleware/auth";
import { createMerchantType, deleteMerchantType, getMerchantTypeList, updateMerchantType } from "./merchant.type.controller";
import { createValidator, deleteValidation } from "./merchant.type.validation";

export const merchantTypeRouter = Router();

merchantTypeRouter.get("/all", getMerchantTypeList);
merchantTypeRouter.post("/create", verifyUser, createValidator, createMerchantType);
merchantTypeRouter.put("/update", verifyUser,  updateMerchantType);
merchantTypeRouter.delete("/delete", verifyUser, deleteValidation, deleteMerchantType);
