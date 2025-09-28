import { Router } from "express";
import { verifyUser } from "../../middleware/auth";
import { createProtein, deleteProtein, getProtein, getProteinList, restaurantProteinList, update_protein } from "./protein.controller";
import { create_validator, detail_validator, list_validator, restaurant_validator } from "./protein.validator";

export const proteinRouter = Router();

proteinRouter.post("/create", verifyUser, create_validator, createProtein);
proteinRouter.get("/all", list_validator, getProteinList);
proteinRouter.get("/details", detail_validator, getProtein);
proteinRouter.get("/restaurant", restaurant_validator, restaurantProteinList);
proteinRouter.delete("/delete", verifyUser, detail_validator, deleteProtein);
proteinRouter.put("/update", update_protein);