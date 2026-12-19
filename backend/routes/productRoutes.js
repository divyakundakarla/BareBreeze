// ============================================================
//  routes/productRoutes.js
// ============================================================

const express           = require('express');
const router            = express.Router();
const ProductController = require('../controllers/productController');

router.get('/',           ProductController.getAll);
router.get('/type/:type', ProductController.getByType);
router.get('/:id',        ProductController.getById);

module.exports = router;
