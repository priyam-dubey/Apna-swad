import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import foodModel from "../models/foodModel.js";
import Stripe from "stripe";

const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY)
  : null;

const DELIVERY_FEE = 2;
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";

const requireAdmin = async (userId, res) => {
  const user = await userModel.findById(userId);
  if (!user || user.role !== "admin") {
    res
      .status(403)
      .json({ success: false, message: "Access denied. Admins only." });
    return false;
  }
  return true;
};

// ─── Place order ──────────────────────────────────────────────────────────────
const placeOrder = async (req, res) => {
  try {
    const { userId, items, address } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "Cart is empty." });
    }

    if (!address || typeof address !== "object") {
      return res
        .status(400)
        .json({ success: false, message: "Delivery address is required." });
    }

    if (!stripe) {
      return res
        .status(500)
        .json({ success: false, message: "Payment gateway is not configured." });
    }

    // Recompute prices from DB when possible to prevent client-side price tampering
    const dbFoods = await foodModel.find({
      _id: { $in: items.map((i) => i._id).filter(Boolean) },
    });
    const foodMap = new Map(dbFoods.map((f) => [String(f._id), f]));

    let subtotal = 0;
    const normalizedItems = items.map((item) => {
      const qty = Math.max(1, Number(item.quantity) || 1);
      const dbFood = item._id ? foodMap.get(String(item._id)) : null;
      const unitPrice = dbFood ? Number(dbFood.price) : Number(item.price);
      const safePrice = Number.isFinite(unitPrice) && unitPrice > 0 ? unitPrice : 0;
      subtotal += safePrice * qty;
      return {
        ...item,
        name: dbFood ? dbFood.name : item.name,
        price: safePrice,
        quantity: qty,
      };
    });

    const totalAmount = Number((subtotal + DELIVERY_FEE).toFixed(2));

    const newOrder = new orderModel({
      userId,
      items: normalizedItems,
      amount: totalAmount,
      address,
    });
    await newOrder.save();

    const line_items = normalizedItems.map((item) => ({
      price_data: {
        currency: "inr",
        product_data: { name: item.name },
        unit_amount: Math.round(item.price * 100),
      },
      quantity: item.quantity,
    }));

    line_items.push({
      price_data: {
        currency: "inr",
        product_data: { name: "Delivery Charges" },
        unit_amount: Math.round(DELIVERY_FEE * 100),
      },
      quantity: 1,
    });

    let session;
    try {
      session = await stripe.checkout.sessions.create({
        line_items,
        mode: "payment",
        success_url: `${FRONTEND_URL}/verify?success=true&orderId=${newOrder._id}`,
        cancel_url: `${FRONTEND_URL}/verify?success=false&orderId=${newOrder._id}`,
      });
    } catch (stripeErr) {
      await orderModel.findByIdAndDelete(newOrder._id);
      throw stripeErr;
    }

    // Clear the user's cart only after Stripe checkout session succeeds
    await userModel.findByIdAndUpdate(userId, { cartData: {} });

    return res.json({ success: true, session_url: session.url });
  } catch (error) {
    console.error("placeOrder error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Could not create order. Please try again." });
  }
};

// ─── Verify payment (Stripe callback) ─────────────────────────────────────────
const verifyOrder = async (req, res) => {
  const { orderId, success } = req.body;

  if (!orderId || typeof success === "undefined") {
    return res
      .status(400)
      .json({ success: false, message: "orderId and success are required." });
  }

  try {
    const order = await orderModel.findById(orderId);
    if (!order) {
      return res
        .status(404)
        .json({ success: false, message: "Order not found." });
    }

    if (success === "true" || success === true) {
      await orderModel.findByIdAndUpdate(orderId, { payment: true });
      return res.json({ success: true, message: "Payment confirmed." });
    } else {
      await orderModel.findByIdAndDelete(orderId);
      return res.json({ success: false, message: "Payment cancelled." });
    }
  } catch (error) {
    console.error("verifyOrder error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Verification error." });
  }
};

// ─── User: fetch own orders ───────────────────────────────────────────────────
const userOrders = async (req, res) => {
  try {
    const orders = await orderModel
      .find({ userId: req.body.userId })
      .sort({ date: -1 });
    return res.json({ success: true, data: orders });
  } catch (error) {
    console.error("userOrders error:", error);
    return res.status(500).json({ success: false, message: "Server error." });
  }
};

// ─── Admin: list ALL orders ───────────────────────────────────────────────────
const listOrders = async (req, res) => {
  try {
    const isAdmin = await requireAdmin(req.body.userId, res);
    if (!isAdmin) return;

    const orders = await orderModel.find({}).sort({ date: -1 });
    return res.json({ success: true, data: orders });
  } catch (error) {
    console.error("listOrders error:", error);
    return res.status(500).json({ success: false, message: "Server error." });
  }
};

// ─── Admin: update order status ───────────────────────────────────────────────
const updateStatus = async (req, res) => {
  const { orderId, status } = req.body;

  const validStatuses = ["Food Processing", "Out for delivery", "Delivered"];
  if (!validStatuses.includes(status)) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid status value." });
  }

  try {
    const isAdmin = await requireAdmin(req.body.userId, res);
    if (!isAdmin) return;

    const updated = await orderModel.findByIdAndUpdate(orderId, { status }, { new: true });
    if (!updated) {
      return res.status(404).json({ success: false, message: "Order not found." });
    }
    return res.json({ success: true, message: "Order status updated successfully." });
  } catch (error) {
    console.error("updateStatus error:", error);
    return res.status(500).json({ success: false, message: "Server error." });
  }
};

// ─── Admin: confirm order ─────────────────────────────────────────────────────
const confirmOrder = async (req, res) => {
  const { id } = req.params;
  try {
    const isAdmin = await requireAdmin(req.body.userId, res);
    if (!isAdmin) return;

    const order = await orderModel.findByIdAndUpdate(
      id,
      { status: "Out for delivery", payment: true },
      { new: true }
    );
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found." });
    }
    return res.json({ success: true, message: "Order confirmed.", data: order });
  } catch (error) {
    console.error("confirmOrder error:", error);
    return res.status(500).json({ success: false, message: "Server error." });
  }
};

export { placeOrder, verifyOrder, userOrders, listOrders, updateStatus, confirmOrder };