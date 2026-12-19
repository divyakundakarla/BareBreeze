// controllers/productController.js
const ProductModel = require('../models/productModel');
const { asyncHandler } = require('../utils');

const ProductController = {
  getAll: asyncHandler(async (req, res) => {
    const { search, type, sweat, category, maxPrice, sort } = req.query;
    const products = await ProductModel.filter({ search, type, sweat, category, maxPrice, sort });
    res.json({ success: true, count: products.length, products });
  }),

  getById: asyncHandler(async (req, res) => {
    const product = await ProductModel.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, product });
  }),

  getByType: asyncHandler(async (req, res) => {
    const type = req.params.type;
    const allowed = ['Shoe', 'Sandal', 'Slipper'];
    if (!allowed.includes(type))
      return res.status(400).json({ success: false, message: `Type must be one of: ${allowed.join(', ')}` });
    const products = await ProductModel.getByType(type);
    res.json({ success: true, count: products.length, products });
  })
};

module.exports = ProductController;
