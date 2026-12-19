// ============================================================
//  Bare Breeze — Footwear Management System
//  server.js  |  Main Express Entry Point
// ============================================================

require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const app     = express();

// ── Middleware ──────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ── Routes ─────────────────────────────────────────────────
const authRoutes        = require('./routes/authRoutes');
const productRoutes     = require('./routes/productRoutes');
const orderRoutes       = require('./routes/orderRoutes');
const cartRoutes        = require('./routes/cartRoutes');
const wishlistRoutes    = require('./routes/wishlistRoutes');
const recommendRoutes   = require('./routes/recommendRoutes');
const customizeRoutes   = require('./routes/customizeRoutes');

app.use('/api/auth',      authRoutes);
app.use('/api/products',  productRoutes);
app.use('/api/orders',    orderRoutes);
app.use('/api/cart',      cartRoutes);
app.use('/api/wishlist',  wishlistRoutes);
app.use('/api/recommend', recommendRoutes);
app.use('/api/customize', customizeRoutes);

// ── Health Check ────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({ message: 'Bare Breeze API is running 🚀', version: '1.0.0' });
});

// ── 404 Handler ─────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// ── Global Error Handler ────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

// ── Start Server ────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Bare Breeze backend running on http://localhost:${PORT}`);
});