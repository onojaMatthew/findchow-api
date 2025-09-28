import { Router } from "express";
import { 
  create_admin, 
  delete_account, 
  details, 
  get_list, 
  login, 
  logout, 
  update_account 
} from "./admin.controller";
import { verifyUser } from "../../middleware/auth";

export const adminRouter = Router();

adminRouter.post("/create", create_admin);
adminRouter.get("/list", verifyUser, get_list);
adminRouter.post("/login", login);
adminRouter.post("/logout", logout);
adminRouter.get("/details", verifyUser, details);
adminRouter.put("/update", verifyUser, update_account);
adminRouter.delete("/delete", verifyUser, delete_account);