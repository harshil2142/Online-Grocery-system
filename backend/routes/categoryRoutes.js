const express = require('express');
const router = express.Router();
const {
  getCategories, getCategory, createCategory, updateCategory, deleteCategory,
} = require('../controllers/categoryController');
const { protect, authorize } = require('../middleware/auth');
const { uploadCategory } = require('../utils/cloudinary');

router.get('/', getCategories);
router.get('/:id', getCategory);

router.post('/', protect, authorize('admin'), uploadCategory.single('image'), createCategory);
router.put('/:id', protect, authorize('admin'), uploadCategory.single('image'), updateCategory);
router.delete('/:id', protect, authorize('admin'), deleteCategory);

module.exports = router;
