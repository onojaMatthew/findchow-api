
import { Employee } from "./imployee.schema";
import { error } from "../../config/response";

export const createEmployee = async (req, res) => {
  try {
    const employeeExists = await Employee.findOne({ email: req.body.email });
    if (employeeExists) return res.status(400).json(error("Email already exists", res.statusCode));
    
  } catch (err) {
    return res.status(500).json(error("Something went wrong. Please contact our support for help", res.statusCode));
  }
}