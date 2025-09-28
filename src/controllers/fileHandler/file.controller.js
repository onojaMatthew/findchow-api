import { success, error } from "../../config/response";

export const fileUploader = async (req, res) => {

  try {
    let image_url = req.file;
    if (!image_url) return res.status(404).json(error("Request failed. Please try again", res.statusCode));
    return res.json(success("Success", image_url.location, res.statusCode));
  } catch (err) {
    return res.status(500).json(error(err.message, res.statusCode));
  }
}