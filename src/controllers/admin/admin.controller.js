import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { Admin } from "./admin.schema";
import { error, success } from "../../config/response";
import { Role } from "../../controllers/role/role.schema";
import { pagination } from "../../middleware/pagination";
import key from "../../config/key";
import { sendEmail } from "../../utils/mailer";
import { coupon_code } from "../../utils/code_gen";
import { dynamic_template_data } from "../../utils/template";

export const create_admin = async (req, res) => {
  try {
    const role = await Role.findById({ _id: req.body.role });
    if (!role) return res.status(400).json(error("Role not found", res.statusCode));
    const password = coupon_code();
    const adminExists = await Admin.findOne({ email: req.body.email });
    if (adminExists) return res.status(400).json(error("Email already taken", res.statusCode));
    const hash = bcrypt.hashSync(password, 12);
    let newAdmin = new Admin({...req.body, role, password: hash });
    await newAdmin.save();
    
    const name = newAdmin && newAdmin.full_name && newAdmin.full_name.split(" ")[0];
    const email = newAdmin.email;
    const mail_data = dynamic_template_data({email, template_id: "d-2ebc77f59c39482c9a3848a599eb9214", data: { 
      first_name: name, 
      email_address: email,
      admin_password: password 
    }});
    sendEmail(mail_data)
    return res.json(success("Success", newAdmin, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Something went wrong. Please contact our support for help", res.statusCode));
  }
}

export const login = async (req, res) => {
  try {
    const adminExists = await Admin.findOne({ email: req.body.email })
      .populate({ 
        path: "role",
        model: "Role",
      });
    if (!adminExists) return res.status(400).json(error("Account does not exists", res.statusCode));
    const isMatched = bcrypt.compareSync(req.body.password, adminExists.password);
    if (!isMatched) return res.status(400).json(error("Invalid password", res.statusCode));
    const now = new Date();
    const expires_at = new Date(now.setDate(now.getDate() + 30));
    const { _id, full_name, email, position, role } = adminExists;
    const token = jwt.sign({ _id: adminExists._id, email: adminExists.email, role: adminExists.role }, key.SECRET, { expiresIn: "30d" });
    
    res.cookie("token", `Bearer ${token}`, { expires: new Date(new Date().getDate() + 64800000)});
    return res.header("authorization", `Bearer ${token}`).json(success("Login success!", { 
      token, expires_at, user: { full_name, email, position, _id, role
    }}, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Something went wrong. Please contact our support for help", res.statusCode));
  }
}

export const logout = async (req, res) => {
  try {
    return res.clearCookie("token").json(success("Success", {}, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Something went wrong. Please contact our support for help", res.statusCode));
  }
}

export const get_list = async (req, res) => {
  try {
    const { offset, limit } = pagination(req.query);
    const list = await Admin.paginate({}, { offset, limit, populate: [{
      path: "role",
      model: "Role",
      select: { "name": 1, "createdAt": -1, "updatedAt": -1, "__v": -1 },
      populate: {
        path: "permissions",
        model: "Permission",
        select: { "name": 1, "createdAt": -1, "updatedAt": -1, "__v": -1 },
      }
    }]});
   
    return res.json(success("Success", list, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Something went wrong. Please contact our support for help", res.statusCode));
  }
}

export const details = async (req, res) => {
  try {
    const { id } = req.query;
    const admin = await Admin.findById({ _id: id })
      .populate({
        path: "role",
        model: "Role",
        select: { "name": 1, "createdAt": -1, "updatedAt": -1, "__v": -1 },
        populate: {
          path: "permissions",
          model: "Permission",
          select: { "name": 1, "createdAt": -1, "updatedAt": -1}
        }
      });
    if (!admin) return res.status(400).json(error("Account not found", res.statusCode));
    return res.json(success("Success", admin, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Something went wrong. Please contact our support for help", res.statusCode));
  }
}

export const update_account = async (req, res) => {
  try {
    const { full_name, email, photo, position, phone, role } = req.body;
    const { id } = req.body;
    let admin = await Admin.findById(id);
    if (role) {
      const roleExists = await Role.findById(role);
      if (!roleExists) return res.status(404).json(error("Role not found", res.statusCode));
    }
    if (!admin) return res.status(400).json(error("Account not found", res.statusCode));
    if (full_name) admin.full_name = full_name;
    if (email) admin.email = email;
    if (photo) admin.photo = photo;
    if (position) admin.position = position;
    if (phone) admin.phone = phone;
    if (role) admin.role = role;
    await admin.save();
    return res.json(success("Success", admin, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Something went wrong. Please contact our support for help", res.statusCode));
  }
}

export const delete_account = async (req, res) => {
  try {
    const { id } = req.query;
    const admin = await Admin.findByIdAndDelete({ _id: id });
    if (!admin) return res.status(400).json(error("Account not found", res.statusCode));
    return res.json(success("Success", admin, res.statusCode));
  } catch (err) {
    return res.status(500).json(error("Something went wrong. Please contact our support for help", res.statusCode));
  }
}
