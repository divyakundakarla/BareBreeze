// routes/customizeRoutes.js — Shoe customization engine
const express        = require('express');
const router         = express.Router();
const { v4: uuidv4 } = require('uuid');
const authMiddleware = require('../middleware/auth');
const pool           = require('../config/db');
const ProductModel   = require('../models/productModel');
const { asyncHandler } = require('../utils');

const MATERIAL_PRICES = { Standard: 0, 'Memory Foam': 299, 'Carbon Fiber': 499, 'Gel Cushion': 199 };

const fmt = r => ({
  id: r.id, userId: r.user_id, productId: r.product_id, color: r.color, size: r.size, material: r.material,
  engrave: r.engrave, basePrice: r.base_price, extraCharge: r.extra_charge, totalPrice: r.total_price, createdAt: r.created_at
});

// POST /api/customize
router.post('/', authMiddleware, asyncHandler(async (req, res) => {
  const { productId, color, size, material, engrave } = req.body;

  if (!productId || !color || !size || !material)
    return res.status(400).json({ success: false, message: 'productId, color, size, material are required' });
  if (!(material in MATERIAL_PRICES))
    return res.status(400).json({ success: false, message: `material must be one of: ${Object.keys(MATERIAL_PRICES).join(', ')}` });
  if (engrave && String(engrave).length > 40)
    return res.status(400).json({ success: false, message: 'engrave text must be 40 characters or fewer' });

  const product = await ProductModel.findById(productId);
  if (!product)
    return res.status(404).json({ success: false, message: 'Product not found' });

  const extra = MATERIAL_PRICES[material];
  const id = uuidv4();
  await pool.query(
    `INSERT INTO customizations (id,user_id,product_id,color,size,material,engrave,base_price,extra_charge,total_price)
     VALUES (?,?,?,?,?,?,?,?,?,?)`,
    [id, req.user.id, productId, color, String(size), material, engrave || '', product.price, extra, product.price + extra]);

  const [rows] = await pool.query('SELECT * FROM customizations WHERE id = ?', [id]);
  res.status(201).json({ success: true, message: 'Customization saved', customization: fmt(rows[0]) });
}));

// GET /api/customize
router.get('/', authMiddleware, asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM customizations WHERE user_id = ? ORDER BY created_at DESC', [req.user.id]);
  res.json({ success: true, count: rows.length, customizations: rows.map(fmt) });
}));

module.exports = router;
