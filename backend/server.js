import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// ===== Setup =====
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ===== MongoDB =====
mongoose.connect("mongodb://127.0.0.1:27017/NayaDB");

// ===== Secret Key =====
const JWT_SECRET = "supersecretkey"; // replace with env variable in production

// ===== User Schema =====
const userSchema = new mongoose.Schema({
  username: { type: String, unique: true },
  password: String, // hashed password
  role: { type: String, enum: ["user", "admin"], default: "user" },
});
const User = mongoose.model("User", userSchema);

// ===== Product Schema =====
const productSchema = new mongoose.Schema({
  name: String,
  price: Number,
  image: String,
  description: String,
});
const Product = mongoose.model("Product", productSchema);

// ===== Cart Schema =====
const cartItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
  quantity: { type: Number, default: 1 },
});
const cartSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  items: [cartItemSchema],
});
const Cart = mongoose.model("Cart", cartSchema);

// ===== Order Schema =====
const orderItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
  quantity: { type: Number, required: true },
  price: { type: Number, required: true }
});

const orderSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  items: [orderItemSchema],
  totalAmount: { type: Number, required: true },
  status: { type: String, enum: ["pending", "completed"], default: "pending" },
  createdAt: { type: Date, default: Date.now }
});
const Order = mongoose.model("Order", orderSchema);

// ===== Multer =====
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage });

// ===== Middleware =====
const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token provided" });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ message: "Invalid token" });
  }
};

const isAdmin = (req, res, next) => {
  if (req.user.role !== "admin") return res.status(403).json({ message: "Forbidden: Admin only" });
  next();
};

// ===== Auth Routes =====
app.post("/api/register", async (req, res) => {
  try {
    const { username, password, role } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ username, password: hashedPassword, role });
    await user.save();
    res.status(201).json({ message: "User created" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post("/api/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user) return res.status(404).json({ message: "User not found" });

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) return res.status(401).json({ message: "Invalid password" });

    const token = jwt.sign({ id: user._id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: "1d" });
    res.json({ user: { username: user.username, role: user.role }, token });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Token verification for frontend
app.get("/api/auth/verify", authenticate, async (req, res) => {
  const user = await User.findById(req.user.id).select("-password");
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json({ user });
});

// ===== Product Routes =====
app.post("/api/products", authenticate, isAdmin, upload.single("image"), async (req, res) => {
  try {
    const { name, price, image, description } = req.body;
    const imagePath = req.file ? `/uploads/${req.file.filename}` : image;
    const product = new Product({ name, price, image: imagePath, description });
    await product.save();
    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.put("/api/products/:id", authenticate, isAdmin, async (req, res) => {
  try {
    const { name, price, image, description } = req.body;
    const updated = await Product.findByIdAndUpdate(
      req.params.id,
      { name, price, image, description },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.delete("/api/products/:id", authenticate, isAdmin, async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: "Product deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get("/api/products", async (req, res) => {
  const products = await Product.find();
  res.json(products);
});

app.get("/api/products/:id", async (req, res) => {
  const product = await Product.findById(req.params.id);
  res.json(product);
});

// ===== Cart Routes =====
app.get("/api/cart/:userId", authenticate, async (req, res) => {
  if (req.user.id !== req.params.userId && req.user.role !== "admin")
    return res.status(403).json({ message: "Forbidden" });

  const cart = await Cart.findOne({ userId: req.params.userId }).populate("items.productId");
  res.json(cart || { userId: req.params.userId, items: [] });
});

app.post("/api/cart/:userId", authenticate, async (req, res) => {
  if (req.user.id !== req.params.userId) return res.status(403).json({ message: "Forbidden" });

  const { productId, quantity } = req.body;
  let cart = await Cart.findOne({ userId: req.params.userId });
  if (!cart) {
    cart = new Cart({ userId: req.params.userId, items: [{ productId, quantity }] });
  } else {
    const itemIndex = cart.items.findIndex(item => item.productId.equals(productId));
    if (itemIndex > -1) cart.items[itemIndex].quantity += quantity;
    else cart.items.push({ productId, quantity });
  }
  await cart.save();
  const populatedCart = await Cart.findById(cart._id).populate("items.productId");
  res.json(populatedCart);
});

app.put("/api/cart/:userId/:productId", authenticate, async (req, res) => {
  if (req.user.id !== req.params.userId) return res.status(403).json({ message: "Forbidden" });

  const { quantity } = req.body;
  const cart = await Cart.findOne({ userId: req.params.userId });
  if (!cart) return res.status(404).json({ message: "Cart not found" });

  const itemIndex = cart.items.findIndex(item => item.productId.equals(req.params.productId));
  if (itemIndex === -1) return res.status(404).json({ message: "Product not in cart" });

  if (quantity <= 0) cart.items.splice(itemIndex, 1);
  else cart.items[itemIndex].quantity = quantity;

  await cart.save();
  const populatedCart = await Cart.findById(cart._id).populate("items.productId");
  res.json(populatedCart);
});

app.delete("/api/cart/:userId/:productId", authenticate, async (req, res) => {
  if (req.user.id !== req.params.userId) return res.status(403).json({ message: "Forbidden" });

  const cart = await Cart.findOne({ userId: req.params.userId });
  if (!cart) return res.status(404).json({ message: "Cart not found" });

  cart.items = cart.items.filter(item => !item.productId.equals(req.params.productId));
  await cart.save();
  const populatedCart = await Cart.findById(cart._id).populate("items.productId");
  res.json(populatedCart);
});

app.delete("/api/cart/:userId", authenticate, async (req, res) => {
  if (req.user.id !== req.params.userId) return res.status(403).json({ message: "Forbidden" });

  await Cart.findOneAndDelete({ userId: req.params.userId });
  res.json({ message: "Cart cleared" });
});

// ===== Orders =====
app.post("/api/orders/:userId", authenticate, async (req, res) => {
  if (req.user.id !== req.params.userId) return res.status(403).json({ message: "Forbidden" });

  const { items } = req.body;
  if (!items || items.length === 0) return res.status(400).json({ message: "No items to order" });

  try {
    let totalAmount = 0;
    const detailedItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) continue;
      const price = product.price;
      totalAmount += price * item.quantity;
      detailedItems.push({ productId: product._id, quantity: item.quantity, price });
    }

    const order = new Order({ userId: req.params.userId, items: detailedItems, totalAmount, status: "completed" });
    await order.save();
    await Cart.findOneAndDelete({ userId: req.params.userId });

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin: Get all orders
app.get("/api/orders", authenticate, isAdmin, async (req, res) => {
  const orders = await Order.find().populate("items.productId");
  res.json(orders);
});

// User: Get own orders
app.get("/api/orders/:userId", authenticate, async (req, res) => {
  if (req.user.id !== req.params.userId) return res.status(403).json({ message: "Forbidden" });

  const orders = await Order.find({ userId: req.params.userId }).populate("items.productId");
  res.json(orders);
});

// PUT /api/orders/:orderId - update order status (Admin only)
app.put("/api/orders/:orderId", authenticate, isAdmin, async (req, res) => {
  const { orderId } = req.params;
  const { status } = req.body;
  try {
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: "Order not found" });

    order.status = status;
    await order.save();
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// ===== Start Server =====
app.listen(5000, () => console.log("✅ Backend running on port 5000"));
