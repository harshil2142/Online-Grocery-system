const express = require('express');
const router = express.Router();
const {
  getProducts, getProduct, createProduct, updateProduct, deleteProduct,
  addReview, getFeaturedProducts,
} = require('../controllers/productController');
const { protect, authorize } = require('../middleware/auth');
const { uploadProduct } = require('../utils/cloudinary');
router.get('/featured', getFeaturedProducts);
router.get('/', getProducts);
router.get('/:id', getProduct);

router.post('/', protect, authorize('admin'), uploadProduct.array('images', 5), createProduct);
router.put('/:id', protect, authorize('admin'), uploadProduct.array('images', 5), updateProduct);
router.delete('/:id', protect, authorize('admin'), deleteProduct);

router.post('/:id/reviews', protect, addReview);

module.exports = router;
