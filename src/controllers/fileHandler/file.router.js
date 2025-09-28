import { Router } from "express";
import { upload } from "../../middleware/file_uploader";
import { fileUploader } from "./file.controller";

export const fileRouter = Router();

fileRouter.post("/upload", upload.single("file"), fileUploader);