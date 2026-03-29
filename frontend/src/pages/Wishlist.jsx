import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import { fetchWishlist, removeWishlist } from '../store/slices/wishlistSlice';
import { addToCart } from '../store/slices/cartSlice';

import Loader from '../components/common/Loader';

import { HiOutlineHeart, HiOutlineTrash, HiOutlineShoppingCart } from 'react-icons/hi';

const Wishlist = () => {

  const dispatch = useDispatch();

  const { items, totalItems, loading } = useSelector((state) => state.wishlist);

  useEffect(() => {
    dispatch(fetchWishlist());
  }, [dispatch]);

  if (loading) return <Loader />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">

      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        My Wishlist
      </h1>

      {items.length === 0 ? (

        <div className="text-center py-16">

          <HiOutlineHeart className="w-20 h-20 text-gray-300 mx-auto mb-4" />

          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Your wishlist is empty
          </h2>

          <p className="text-gray-500 mb-6">
            Save products you like to your wishlist
          </p>

          <Link to="/products" className="btn-primary">
            Browse Products
          </Link>

        </div>

      ) : (

        <div className="grid lg:grid-cols-3 gap-6">

          {/* Wishlist items */}
          <div className="lg:col-span-2 space-y-3">

            <div className="flex items-center justify-between mb-2">

              <span className="text-sm text-gray-500">
                {totalItems} items in wishlist
              </span>

            </div>

            {items.map((item) => {

              const product = item.product;

              return (

                <div
                  key={item._id}
                  className="card flex items-center gap-4 p-4"
                >

                  {/* Product image */}
                  <img
                    src={
                      product.images?.[0]?.url ||
                      'https://via.placeholder.com/120'
                    }
                    alt={product.name}
                    className="w-20 h-20 object-cover rounded"
                  />

                  {/* Product info */}
                  <div className="flex-1">

                    <Link
                      to={`/products/${product._id}`}
                      className="font-medium text-gray-900 hover:text-primary-600"
                    >
                      {product.name}
                    </Link>

                    <p className="text-sm text-gray-500">
                      {product.unit}
                    </p>

                    <p className="font-semibold text-gray-900 mt-1">
                      ₹{product.price}
                    </p>

                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">

                    {/* Move to Cart */}
                    <button
                      onClick={() =>
                        dispatch(addToCart({ productId: product._id }))
                      }
                      className="p-2 bg-primary-50 hover:bg-primary-100 text-primary-600 rounded-lg"
                      title="Move to Cart"
                    >
                      <HiOutlineShoppingCart className="w-5 h-5" />
                    </button>

                    {/* Remove */}
                    <button
                      onClick={() => dispatch(removeWishlist(product._id))}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                      title="Remove"
                    >
                      <HiOutlineTrash className="w-5 h-5" />
                    </button>

                  </div>

                </div>

              );

            })}

          </div>

          {/* Right side panel */}
          <div className="lg:col-span-1">

            <div className="card p-5 sticky top-28">

              <h3 className="font-semibold text-gray-900 mb-4">
                Wishlist Summary
              </h3>

              <div className="text-sm space-y-3">

                <div className="flex justify-between">

                  <span className="text-gray-600">
                    Total items
                  </span>

                  <span className="font-medium">
                    {totalItems}
                  </span>

                </div>

              </div>

              <Link
                to="/products"
                className="btn-primary w-full mt-6 block text-center"
              >
                Continue Shopping
              </Link>

            </div>

          </div>

        </div>

      )}

    </div>
  );
};

export default Wishlist;