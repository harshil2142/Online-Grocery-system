const Wishlist = require('../models/wishlist');
const Product = require('../models/Product');


// Get wishlist
const getWishlist = async (req, res, next) => {
  try {

    let wishlist = await Wishlist.findOne({ user: req.user._id })
      .populate('items.product',
        'name images price mrp discount unit stock isActive'
      );

    if (!wishlist) {
      wishlist = await Wishlist.create({ user: req.user._id, items: [] });
    }

    res.json({
      success: true,
      data: wishlist
    });

  } catch (error) {
    next(error);
  }
};


// Add product to wishlist
const addToWishlist = async (req, res, next) => {
  try {

    const { productId } = req.body;

    const product = await Product.findById(productId);

    if (!product || !product.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Product not found or unavailable'
      });
    }

    let wishlist = await Wishlist.findOne({ user: req.user._id });

    if (!wishlist) {
      wishlist = new Wishlist({ user: req.user._id, items: [] });
    }

    const exists = wishlist.items.find(
      (item) => item.product.toString() === productId
    );

    if (exists) {
      return res.status(400).json({
        success: false,
        message: 'Product already in wishlist'
      });
    }

    wishlist.items.push({ product: productId });

    await wishlist.save();

    wishlist = await Wishlist.findById(wishlist._id).populate(
      'items.product',
      'name images price mrp discount unit stock isActive'
    );

    res.json({
      success: true,
      data: wishlist
    });

  } catch (error) {
    next(error);
  }
};


// Remove product from wishlist
const removeFromWishlist = async (req, res, next) => {
  try {

    let wishlist = await Wishlist.findOne({ user: req.user._id });

    if (!wishlist) {
      return res.status(404).json({
        success: false,
        message: 'Wishlist not found'
      });
    }

    wishlist.items = wishlist.items.filter(
      (item) => item.product.toString() !== req.params.productId
    );

    await wishlist.save();

    wishlist = await Wishlist.findById(wishlist._id).populate(
      'items.product',
      'name images price mrp discount unit stock isActive'
    );

    res.json({
      success: true,
      data: wishlist
    });

  } catch (error) {
    next(error);
  }
};


// Clear wishlist
const clearWishlist = async (req, res, next) => {
  try {

    const wishlist = await Wishlist.findOne({ user: req.user._id });

    if (wishlist) {
      wishlist.items = [];
      await wishlist.save();
    }

    res.json({
      success: true,
      data: { items: [], totalItems: 0 }
    });

  } catch (error) {
    next(error);
  }
};


module.exports = {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  clearWishlist
};