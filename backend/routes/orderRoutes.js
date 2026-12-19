// routes/orderRoutes.js
const express        = require('express');
const router         = express.Router();
const authMiddleware = require('../middleware/auth');
const OrderModel     = require('../models/orderModel');
const { asyncHandler } = require('../utils');

router.use(authMiddleware);

// GET /api/orders
router.get('/', asyncHandler(async (req, res) => {
  const orders = await OrderModel.getByUser(req.user.id);
  res.json({ success: true, count: orders.length, orders });
}));

// POST /api/orders — place order from cart (transactional, deducts stock)
router.post('/', asyncHandler(async (req, res) => {
  try {
    const order = await OrderModel.placeFromCart(req.user.id);
    res.status(201).json({ success: true, message: 'Order placed!', order });
  } catch (e) {
    if (e.status) return res.status(e.status).json({ success: false, message: e.message });
    throw e;
  }
}));

// GET /api/orders/:id
router.get('/:id', asyncHandler(async (req, res) => {
  const order = await OrderModel.findById(req.params.id);
  if (!order || order.userId !== req.user.id)
    return res.status(404).json({ success: false, message: 'Order not found' });
  res.json({ success: true, order });
}));

module.exports = router;
