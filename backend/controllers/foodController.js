import foodModel from "../models/foodModel.js";
import userModel from "../models/userModel.js";
import fs from "fs";
import path from "path";

// Shared admin check
const isAdmin = async (userId) => {
  const user = await userModel.findById(userId);
  return user && user.role === "admin";
};

const unlinkUpload = (filename) => {
  if (!filename) return;
  const safeName = path.basename(filename);
  fs.unlink(path.join("uploads", safeName), (err) => {
    if (err && err.code !== "ENOENT") {
      console.warn("Could not delete image file:", err.message);
    }
  });
};

// ─── Add food ─────────────────────────────────────────────────────────────────
const addFood = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: "Image is required." });
  }

  try {
    if (!(await isAdmin(req.body.userId))) {
      unlinkUpload(req.file.filename);
      return res.status(403).json({ success: false, message: "Access denied. Admins only." });
    }

    const name = (req.body.name || "").trim();
    const description = (req.body.description || "").trim();
    const category = (req.body.category || "").trim();
    const price = Number(req.body.price);

    if (!name || !description || !category) {
      unlinkUpload(req.file.filename);
      return res
        .status(400)
        .json({ success: false, message: "Name, description, and category are required." });
    }

    if (!Number.isFinite(price) || price <= 0) {
      unlinkUpload(req.file.filename);
      return res
        .status(400)
        .json({ success: false, message: "Price must be a valid positive number." });
    }

    const food = new foodModel({
      name,
      description,
      price,
      category,
      image: path.basename(req.file.filename),
    });
    await food.save();
    return res.json({ success: true, message: "Food item added successfully." });
  } catch (error) {
    console.error("addFood error:", error);
    unlinkUpload(req.file?.filename);
    return res.status(500).json({ success: false, message: "Server error." });
  }
};

// ─── List all food ────────────────────────────────────────────────────────────
const listFood = async (_req, res) => {
  try {
    const foods = await foodModel.find({});
    return res.json({ success: true, data: foods });
  } catch (error) {
    console.error("listFood error:", error);
    return res.status(500).json({ success: false, message: "Server error." });
  }
};

// ─── Remove food ──────────────────────────────────────────────────────────────
const removeFood = async (req, res) => {
  try {
    if (!(await isAdmin(req.body.userId))) {
      return res.status(403).json({ success: false, message: "Access denied. Admins only." });
    }

    const food = await foodModel.findById(req.body.id);
    if (!food) {
      return res.status(404).json({ success: false, message: "Food item not found." });
    }

    unlinkUpload(food.image);

    await foodModel.findByIdAndDelete(req.body.id);
    return res.json({ success: true, message: "Food item removed." });
  } catch (error) {
    console.error("removeFood error:", error);
    return res.status(500).json({ success: false, message: "Server error." });
  }
};

export { addFood, listFood, removeFood };