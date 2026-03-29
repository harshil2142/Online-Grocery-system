const Category = require('../models/Category');
const { createSlug } = require('../utils/helpers');
const { deleteImage } = require('../utils/cloudinary');

// @desc    Get all categories
// @route   GET /api/categories
const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true, parent: null })
      .populate({ path: 'subcategories', match: { isActive: true } })
      .sort('order')
      .lean();

    res.json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single category
// @route   GET /api/categories/:id
const getCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id).populate('subcategories');
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }
    res.json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

// @desc    Create category (admin)
// @route   POST /api/categories
const createCategory = async (req, res, next) => {
  try {
    const { name, description, parent, order } = req.body;

    const image = req.file ? { url: req.file.path, publicId: req.file.filename } : {};
    const slug = createSlug(name);

    const category = await Category.create({ name, slug, description, image, parent, order });
    res.status(201).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

// @desc    Update category (admin)
// @route   PUT /api/categories/:id
const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    if (req.file) {
      if (category.image && category.image.publicId) {
        await deleteImage(category.image.publicId);
      }
      req.body.image = { url: req.file.path, publicId: req.file.filename };
    }

    const updated = await Category.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete category (admin)
// @route   DELETE /api/categories/:id
const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    if (category.image && category.image.publicId) {
      await deleteImage(category.image.publicId);
    }

    await category.deleteOne();
    res.json({ success: true, message: 'Category deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getCategories, getCategory, createCategory, updateCategory, deleteCategory };
