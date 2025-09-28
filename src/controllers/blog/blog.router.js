import { Router } from "express";
import { createBlog, deleteBlog, fetchBlog, fetchBlogs, updateBlog } from "./blog.controller";
const router = Router();

router.post("/create", createBlog);
router.get("/list", fetchBlogs);
router.get("/details", fetchBlog);
router.put("/update", updateBlog);
router.delete("/delete", deleteBlog);

export { router as BlogRoutes }