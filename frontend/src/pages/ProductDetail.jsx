
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProduct, clearCurrentProduct } from '../store/slices/productSlice';
import { addToCart } from '../store/slices/cartSlice';
import Loader from '../components/common/Loader';
import ErrorMessage from '../components/common/ErrorMessage';
import axios from 'axios';
import { HiStar, HiOutlineStar, HiOutlineShoppingCart, HiMinus, HiPlus, HiOutlineChevronLeft } from 'react-icons/hi';

const ProductDetail = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { currentProduct: product, loading, error } = useSelector((state) => state.products);
  const { user } = useSelector((state) => state.auth);

  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(null);

  /* Review states */
  const [rating, setRating] = useState('');
  const [comment, setComment] = useState('');
  const [loadingReview, setLoadingReview] = useState(false);

  useEffect(() => {
    dispatch(fetchProduct(id));
    return () => dispatch(clearCurrentProduct());
  }, [dispatch, id]);

  const handleAddToCart = () => {
    dispatch(addToCart({ productId: product._id, quantity }));
  };

  /* Submit Review */
  const submitReview = async () => {
  if (!rating || !comment) {
    alert("Please select rating and write a comment");
    return;
  }

  try {
    setLoadingReview(true);

    await axios.post(
      `/api/products/${product._id}/reviews`,
      { rating, comment },
      {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      }
    );

    alert("Review submitted successfully");

    setRating("");
    setComment("");

    dispatch(fetchProduct(id));

  } catch (err) {
    alert(err.response?.data?.message || "Error submitting review");
  } finally {
    setLoadingReview(false);
  }
};
  if (loading) return <Loader />;
  if (error) return <ErrorMessage message={error} />;
  if (!product) return <ErrorMessage message="Product not found" />;

  const discountPercent =
    product.discount ||
    (product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">

      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link to="/products" className="flex items-center gap-1 hover:text-primary-600">
          <HiOutlineChevronLeft className="w-4 h-4" /> Products
        </Link>
        <span>/</span>
        <span className="text-gray-900 truncate">{product.name}</span>
      </div>

      <div className="grid md:grid-cols-2 gap-8">

        {/* Images */}
        <div>
          <div className="aspect-square bg-gray-100 rounded-2xl overflow-hidden mb-3">
            <img
              src={
                selectedImage !== null
                  ? product.images?.[selectedImage]?.url
                  : product.images?.[0]?.url ||
                    'https://via.placeholder.com/600x600?text=Product'
              }
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          {product.images?.length > 1 && (
            <div className="flex gap-2">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`w-16 h-16 rounded-lg overflow-hidden border-2 ${
                    idx === selectedImage ? 'border-primary-600' : 'border-transparent'
                  }`}
                >
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div>

          <p className="text-sm text-gray-500 mb-1">{product.brand}</p>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{product.name}</h1>
          <p className="text-sm text-gray-500 mb-4">{product.unit}</p>

          {/* Rating */}
          {product.avgRating > 0 && (
            <div className="flex items-center gap-2 mb-4">
              <div className="flex items-center gap-0.5">
                {[1,2,3,4,5].map((star) =>
                  star <= product.avgRating
                    ? <HiStar key={star} className="w-5 h-5 text-yellow-400"/>
                    : <HiOutlineStar key={star} className="w-5 h-5 text-gray-300"/>
                )}
              </div>

              <span className="text-sm text-gray-500">
                {product.avgRating.toFixed(1)} ({product.numReviews} reviews)
              </span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-center gap-3 mb-6">
            <span className="text-3xl font-bold">₹{product.price}</span>

            {product.mrp > product.price && (
              <>
                <span className="text-lg text-gray-400 line-through">₹{product.mrp}</span>
                <span className="badge bg-red-100 text-red-700">{discountPercent}% OFF</span>
              </>
            )}
          </div>

          {/* Stock */}
          {product.stock > 0 ? (
            <p className="text-sm text-green-600 mb-6">In Stock ({product.stock})</p>
          ) : (
            <p className="text-sm text-red-600 mb-6">Out of Stock</p>
          )}

          {/* Add to Cart */}
          {product.stock > 0 && user && (
            <div className="flex items-center gap-4 mb-8">

              <div className="flex items-center border rounded-lg">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="p-3">
                  <HiMinus />
                </button>

                <span className="px-5">{quantity}</span>

                <button onClick={() => setQuantity(quantity + 1)} className="p-3">
                  <HiPlus />
                </button>
              </div>

              <button onClick={handleAddToCart} className="btn-primary flex-1">
                <HiOutlineShoppingCart className="w-5 h-5"/>
                Add to Cart
              </button>

            </div>
          )}

          {!user && (
            <Link to="/login" className="btn-primary w-full mb-8">
              Login to Add to Cart
            </Link>
          )}

          {/* Description */}
          <div className="border-t pt-6">
            <h3 className="font-semibold mb-2">Description</h3>
            <p className="text-sm text-gray-600">{product.description}</p>
          </div>

        </div>
      </div>

      {/* Reviews */}
      {product.reviews?.length > 0 && (
        <div className="mt-12 border-t pt-8">
          <h2 className="text-xl font-bold mb-6">
            Customer Reviews ({product.reviews.length})
          </h2>

          <div className="space-y-4">
            {product.reviews.map((review, idx) => (
              <div key={idx} className="card p-4">

                <div className="flex justify-between mb-2">
                  <span className="font-medium">{review.name}</span>
                  <span className="text-xs text-gray-400">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="flex items-center gap-1 mb-2">
                  {[1,2,3,4,5].map((star) =>
                    star <= review.rating
                      ? <HiStar key={star} className="text-yellow-400"/>
                      : <HiOutlineStar key={star} className="text-gray-300"/>
                  )}
                </div>

                {review.comment && (
                  <p className="text-sm text-gray-600">{review.comment}</p>
                )}

              </div>
            ))}
          </div>
        </div>
      )}

      {/* Write Review */}
      {user && (
        <div className="mt-10 border-t pt-6 max-w-md">

          <h3 className="text-lg font-semibold mb-4">
            Write a Review
          </h3>

          <select
            value={rating}
            onChange={(e)=>setRating(e.target.value)}
            className="w-full border p-2 rounded mb-3"
          >
            <option value="">Select Rating</option>
            <option value="1">⭐ 1 - Poor</option>
            <option value="2">⭐⭐ 2 - Fair</option>
            <option value="3">⭐⭐⭐ 3 - Good</option>
            <option value="4">⭐⭐⭐⭐ 4 - Very Good</option>
            <option value="5">⭐⭐⭐⭐⭐ 5 - Excellent</option>
          </select>

          <textarea
            placeholder="Write your review..."
            value={comment}
            onChange={(e)=>setComment(e.target.value)}
            className="w-full border p-2 rounded mb-3"
            rows="3"
          />

          <button
            onClick={submitReview}
            disabled={loadingReview}
            className="btn-primary w-full"
          >
            {loadingReview ? 'Submitting...' : 'Submit Review'}
          </button>

        </div>
      )}

    </div>
  );
};

export default ProductDetail;