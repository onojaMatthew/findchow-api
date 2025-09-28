import { Router } from "express";
import { createCarousel, carouselList, updateCarousel, deleteCarousel } from "./carousel.controller";
import { verifyUser } from "../../middleware/auth";

const router = Router();

router.post("/create", verifyUser, createCarousel);
router.get("/list", carouselList);
router.put("/update", updateCarousel);
router.delete("/delete", verifyUser, deleteCarousel);

export { router as carouselRoute };