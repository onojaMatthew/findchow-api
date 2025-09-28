import { Router } from "express";
import { verifyUser } from "../../middleware/auth";
import { 
  create_charge, 
  fee_delete, 
  fee_details, 
  fee_list, 
  fee_update
} from "./service.controller";
import { create_validator, query_validator, update_validator } from "./service.validation";

export const feeRouter = Router();

feeRouter.post("/create", verifyUser, create_validator, create_charge);
feeRouter.get("/list", fee_list);
feeRouter.get("/details", query_validator, fee_details);
feeRouter.put("/update", verifyUser, update_validator, fee_update);
feeRouter.delete("/delete", verifyUser, query_validator, fee_delete);