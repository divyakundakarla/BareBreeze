// routes/cartRoutes.js
const express        = require('express');
const router         = express.Router();
const authMiddleware = require('../middleware/auth');
const CartModel      = require('../models/cartModel');
const ProductModel   = require('../models/productModel');
const pool           = require('../config/db');
const { asyncHandler } = require('../utils');

router.use(authMiddleware);

// GET /api/cart
router.get('/', asyncHandler(async (req, res) => {
  res.json({ success: true, ...(await CartModel.getSummary(req.user.id)) });
}));

// POST /api/cart  { productId, customizationId? }
router.post('/', asyncHandler(async (req, res) => {
  const { productId, customizationId } = req.body;
  const product = await ProductModel.findById(productId);
  if (!product)
    return res.status(404).json({ success: false, message: 'Product not found' });

  if (customizationId) {
    const [rows] = await pool.query('SELECT id FROM customizations WHERE id = ? AND user_id = ? AND product_id = ?',
      [customizationId, req.user.id, productId]);
    if (!rows.length)
      return res.status(404).json({ success: false, message: 'Customization not found for this product' });
  }
  const item = await CartModel.addItem(req.user.id, product, customizationId || null);
  res.status(201).json({ success: true, message: 'Item added to cart', item });
}));

// DELETE /api/cart/:cartId
router.delete('/:cartId', asyncHandler(async (req, res) => {
  const removed = await CartModel.removeItem(req.user.id, req.params.cartId);
  if (!removed) return res.status(404).json({ success: false, message: 'Cart item not found' });
  res.json({ success: true, message: 'Item removed from cart' });
}));

// DELETE /api/cart
router.delete('/', asyncHandler(async (req, res) => {
  await CartModel.clearCart(req.user.id);
  res.json({ success: true, message: 'Cart cleared' });
}));

module.exports = router;
