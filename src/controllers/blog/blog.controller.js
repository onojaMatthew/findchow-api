import { Blog } from "./blog.schema";
import { error, success } from "../../config/response";
import { paginated_data } from "../../middleware/pagination";

export const createBlog = async (req, res) => {
  try {
    const { title } = req.body;
    const blogExists = await Blog.findOne({ title: title.toLowerCase() });
    if (blogExists) return res.status(400).json(error(`A blog exists with the title: ${title}`, res.statusCode));
    let blog = new Blog(data);
    await blog.save();

    return res.json(success("Success", blog, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Internal server error. Please contact support", res.statusCode));
  }
}

export const fetchBlogs = async (req, res) => {
  try {
    const { page, limit } = req.query;

    const blogs = await Blog.find({});
    const pageCount = page ? +page : 1;
    const pageLimit = limit ? +limit : 20;
    const result = paginated_data(blogs, pageCount, pageLimit);
    return res.json(success("Success", result, res.statusCode));

  } catch (err) {
    return res.status(500).json(error("Internal server error. Please contact support", res.statusCode));
  }
}

export const fetchBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.query.id);
    if (!blog) return res.status(400).json(error("No records found", res.statusCode)); 
    return res.json(success("Success", blog, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Internal server error. Please contact support", res.statusCode));
  }
}

export const updateBlog = async (req, res) => {
  try {
    const blog = await Blog.findByIdAndUpdate(req.query.id, req.body, { new: true });
    if (!blog) return res.status(400).json(error(`No blog post found with ID: ${req.query.id}`, res.statusCode));
    return res.json(success("Success", blog, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Internal server error. Please contact support", res.statusCode));
  }
}

export const deleteBlog = async (req, res) => {
  try {
    const blog = await Blog.findByIdAndDelete(req.query.id);
    if (!blog) return res.status(400).json(error(`No blog post found with ID: ${req.query.id}`, res.statusCode));
    return res.json(success("Success", blog, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Internal server error. Please contact support", res.statusCode));
  }
}