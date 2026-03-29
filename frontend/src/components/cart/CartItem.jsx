import { useDispatch } from 'react-redux';
import { HiOutlineTrash, HiPlus, HiMinus } from 'react-icons/hi';
import { updateCartItem, removeFromCart } from '../../store/slices/cartSlice';

const CartItem = ({ item }) => {
  const dispatch = useDispatch();
  const product = item.product;

  if (!product) return null;

  const handleQuantityChange = (newQty) => {
    if (newQty < 1) return;
    dispatch(updateCartItem({ productId: product._id, quantity: newQty }));
  };

  return (
    <div className="flex gap-4 p-4 bg-white rounded-xl border border-gray-100">
      {/* Image */}
      <img
        src={(product.images?.length >= 2 ? product.images[1].url : product.images?.[0]?.url) || 'https://via.placeholder.com/100x100?text=Product'}
        alt={product.name}
        className="w-20 h-20 object-cover rounded-lg shrink-0"
      />

      {/* Details */}
      <div className="flex-1 min-w-0">
        <h3 className="font-medium text-gray-900 text-sm line-clamp-2">{product.name}</h3>
        <p className="text-xs text-gray-500 mt-0.5">{product.unit}</p>

        <div className="flex items-center justify-between mt-3">
          {/* Quantity controls */}
          <div className="flex items-center border border-gray-300 rounded-lg">
            <button
              onClick={() => handleQuantityChange(item.quantity - 1)}
              className="p-1.5 hover:bg-gray-100 rounded-l-lg transition-colors"
              disabled={item.quantity <= 1}
            >
              <HiMinus className="w-4 h-4" />
            </button>
            <span className="px-3 text-sm font-medium min-w-[2rem] text-center">
              {item.quantity}
            </span>
            <button
              onClick={() => handleQuantityChange(item.quantity + 1)}
              className="p-1.5 hover:bg-gray-100 rounded-r-lg transition-colors"
              disabled={item.quantity >= (product.stock || 10)}
            >
              <HiPlus className="w-4 h-4" />
            </button>
          </div>

          {/* Price */}
          <div className="text-right">
            <p className="font-semibold text-gray-900">₹{(item.price * item.quantity).toFixed(2)}</p>
            {item.quantity > 1 && (
              <p className="text-xs text-gray-500">₹{item.price} each</p>
            )}
          </div>
        </div>
      </div>

      {/* Remove */}
      <button
        onClick={() => dispatch(removeFromCart(product._id))}
        className="self-start p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
      >
        <HiOutlineTrash className="w-5 h-5" />
      </button>
    </div>
  );
};

export default CartItem;
