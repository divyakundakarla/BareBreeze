// routes/wishlistRoutes.js
const express        = require('express');
const router         = express.Router();
const authMiddleware = require('../middleware/auth');
const WishlistModel  = require('../models/wishlistModel');
const ProductModel   = require('../models/productModel');
const { asyncHandler } = require('../utils');

router.use(authMiddleware);

router.get('/', asyncHandler(async (req, res) => {
  res.json({ success: true, wishlist: await WishlistModel.getWishlist(req.user.id) });
}));

router.post('/toggle', asyncHandler(async (req, res) => {
  const { productId } = req.body;
  if (!productId)
    return res.status(400).json({ success: false, message: 'productId is required' });
  if (!(await ProductModel.findById(productId)))
    return res.status(404).json({ success: false, message: 'Product not found' });
  res.json({ success: true, ...(await WishlistModel.toggle(req.user.id, productId)) });
}));

module.exports = router;
