import { Router } from "express";
import { verifyUser } from "../../middleware/auth";
import { createFavorite, deleteFavorite, unfavorite, userFavorites } from "./favorite.controller";

export const favoriteRoutes = Router();

favoriteRoutes.post("/create", createFavorite);
// favoriteRoutes.get("/all", () => console.log("in the route"), favoriteList);
favoriteRoutes.get("/user/favorites", userFavorites);
favoriteRoutes.put("/remove", verifyUser, unfavorite);
favoriteRoutes.delete("/delete", deleteFavorite);