
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { HiOutlineShoppingCart, HiStar, HiOutlineHeart, HiHeart } from 'react-icons/hi';

import { addToCart } from '../../store/slices/cartSlice';
import { addWishlist, removeWishlist } from '../../store/slices/wishlistSlice';

const ProductCard = ({ product }) => {

  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);
  const wishlist = useSelector((state) => state.wishlist);

  // Check if product is in wishlist
  const isWishlisted = wishlist.items?.some(
    (item) => item.product && item.product._id === product._id
  );

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (user) {
      dispatch(addToCart({ productId: product._id }));
    }
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) return;

    if (isWishlisted) {
      dispatch(removeWishlist(product._id));
    } else {
      dispatch(addWishlist(product._id));
    }
  };

  const discountPercent =
    product.discount ||
    (product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0);

  return (
    <Link
      to={`/products/${product._id}`}
      className="card group hover:shadow-md transition-shadow"
    >

      {/* Image */}
      <div className="relative aspect-square bg-gray-100 overflow-hidden">

        <img
          src={
            (product.images?.length >= 2
              ? product.images[1].url
              : product.images?.[0]?.url) ||
            'https://via.placeholder.com/300x300?text=Product'
          }
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />

        {/* ❤️ Wishlist Button */}
        {user && (
          <button
            onClick={handleWishlist}
            className="absolute top-2 right-2 bg-white p-2 rounded-full shadow hover:bg-red-50 transition"
          >
            {isWishlisted ? (
              <HiHeart className="w-5 h-5 text-red-500" />
            ) : (
              <HiOutlineHeart className="w-5 h-5 text-gray-500" />
            )}
          </button>
        )}

        {discountPercent > 0 && (
          <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
            {discountPercent}% OFF
          </span>
        )}

      </div>

      {/* Details */}
      <div className="p-3">

        <p className="text-xs text-gray-500 mb-1">{product.unit}</p>

        <h3 className="text-sm font-medium text-gray-900 line-clamp-2 mb-1 min-h-[2.5rem]">
          {product.name}
        </h3>

        {product.avgRating > 0 && (
          <div className="flex items-center gap-1 mb-2">

            <div className="flex items-center gap-0.5 bg-primary-600 text-white text-xs px-1.5 py-0.5 rounded">
              <span>{product.avgRating.toFixed(1)}</span>
              <HiStar className="w-3 h-3" />
            </div>

            <span className="text-xs text-gray-500">
              ({product.numReviews})
            </span>

          </div>
        )}

        <div className="flex items-center justify-between mt-auto">

          <div>
            <span className="text-base font-bold text-gray-900">
              ₹{product.price}
            </span>

            {product.mrp > product.price && (
              <span className="text-xs text-gray-400 line-through ml-1.5">
                ₹{product.mrp}
              </span>
            )}
          </div>

          {product.stock > 0 && user && (
            <button
              onClick={handleAddToCart}
              className="p-2 bg-primary-50 hover:bg-primary-100 text-primary-600 rounded-lg transition-colors"
            >
              <HiOutlineShoppingCart className="w-5 h-5" />
            </button>
          )}

        </div>

      </div>

    </Link>
  );
};

export default ProductCard;