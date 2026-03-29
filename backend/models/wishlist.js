const mongoose = require('mongoose');

const wishlistItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  }
});

const wishlistSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true
    },

    items: [wishlistItemSchema],

    totalItems: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

// Calculate total items
wishlistSchema.pre('save', function (next) {
  this.totalItems = this.items.length;
  next();
});

module.exports = mongoose.model('Wishlist', wishlistSchema);