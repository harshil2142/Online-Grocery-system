

// import { useEffect, useState } from 'react';
// import { Link, useNavigate } from 'react-router-dom';
// import { useDispatch, useSelector } from 'react-redux';
// import { fetchCart, clearCart } from '../store/slices/cartSlice';
// import { couponAPI } from '../api/axios';
// import CartItem from '../components/cart/CartItem';
// import Loader from '../components/common/Loader';
// import { HiOutlineShoppingCart, HiOutlineTrash } from 'react-icons/hi';

// const Cart = () => {
//   const dispatch = useDispatch();
//   const navigate = useNavigate();

//   const { items, totalAmount, totalItems, loading } =
//     useSelector((state) => state.cart);

//   // ✅ Coupon states
//   const [couponCode, setCouponCode] = useState('');
//   const [discount, setDiscount] = useState(0);
//   const [couponMsg, setCouponMsg] = useState('');
//   const [appliedCoupon, setAppliedCoupon] = useState(null);
//   const [availableCoupons, setAvailableCoupons] = useState([]);
//   const [showCoupons, setShowCoupons] = useState(false); // modal toggle

//   useEffect(() => {
//     dispatch(fetchCart());
//   }, [dispatch]);

//   // 🚚 Delivery logic
//   const deliveryCharge = totalAmount >= 500 ? 0 : 40;

//   // ✅ Final total
//   const grandTotal = totalAmount + deliveryCharge - discount;

//   // ✅ APPLY COUPON
//   const applyCoupon = async () => {
//     if (!couponCode) {
//       setCouponMsg('Enter coupon code');
//       return;
//     }

//     try {
//       const res = await couponAPI.validateCoupon({
//         code: couponCode,
//         orderAmount: totalAmount
//       });

//       const data = res.data.data;

//       setDiscount(data.discount);
//       setAppliedCoupon(data);
//       setCouponMsg(`✅ ${data.code} applied. You saved ₹${data.discount}`);
//     } catch (error) {
//       setDiscount(0);
//       setAppliedCoupon(null);
//       setCouponMsg(error.response?.data?.message || 'Invalid coupon ❌');
//     }
//   };

//   // ✅ FETCH ALL COUPONS
//   const fetchAllCoupons = async () => {
//     try {
//       const res = await couponAPI.getAllCoupons(); // make sure API exists
//       setAvailableCoupons(res.data.data);
//       setShowCoupons(true);
//     } catch (error) {
//       console.error('Error fetching coupons:', error);
//     }
//   };

//   if (loading) return <Loader />;

//   return (
//     <div className="max-w-7xl mx-auto px-4 py-6">
//       <h1 className="text-2xl font-bold text-gray-900 mb-6">
//         Shopping Cart
//       </h1>

//       {items.length === 0 ? (
//         <div className="text-center py-16">
//           <HiOutlineShoppingCart className="w-20 h-20 text-gray-300 mx-auto mb-4" />
//           <h2 className="text-xl font-semibold text-gray-900 mb-2">
//             Your cart is empty
//           </h2>
//           <p className="text-gray-500 mb-6">
//             Add some products to get started
//           </p>
//           <Link to="/products" className="btn-primary">
//             Browse Products
//           </Link>
//         </div>
//       ) : (
//         <div className="grid lg:grid-cols-3 gap-6">
//           {/* Cart Items */}
//           <div className="lg:col-span-2 space-y-3">
//             <div className="flex items-center justify-between mb-2">
//               <span className="text-sm text-gray-500">
//                 {totalItems} items in cart
//               </span>
//               <button
//                 onClick={() => dispatch(clearCart())}
//                 className="text-sm text-red-500 hover:text-red-700 flex items-center gap-1"
//               >
//                 <HiOutlineTrash className="w-4 h-4" />
//                 Clear all
//               </button>
//             </div>

//             {items.map((item) => (
//               <CartItem key={item._id} item={item} />
//             ))}
//           </div>

//           {/* Order Summary */}
//           <div className="lg:col-span-1">
//             <div className="card p-5 sticky top-28">
//               <h3 className="font-semibold text-gray-900 mb-4">
//                 Order Summary
//               </h3>

//               {/* ✅ Coupon UI */}
//               <div className="mb-4">
//                 <div className="flex gap-2">
//                   <input
//                     value={couponCode}
//                     onChange={(e) => setCouponCode(e.target.value)}
//                     placeholder="Enter coupon"
//                     className="border p-2 flex-1 rounded"
//                   />
//                   <button
//                     onClick={applyCoupon}
//                     className="bg-green-600 text-white px-4 rounded"
//                   >
//                     Apply
//                   </button>
//                 </div>

//                 {/* ✅ View All Coupons */}
//                 <button
//                   onClick={fetchAllCoupons}
//                   className="mt-2 text-sm text-blue-600 hover:underline"
//                 >
//                   View All Coupons
//                 </button>

//                 {/* ✅ Message */}
//                 {couponMsg && (
//                   <p className={`text-sm mt-2 ${discount > 0 ? 'text-green-600' : 'text-red-500'}`}>
//                     {couponMsg}
//                   </p>
//                 )}
//               </div>

//              {/* ✅ Coupon Modal */}
// {showCoupons && (
//   <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
//     <div className="bg-white rounded p-6 w-96 max-h-[80vh] overflow-auto">
//       <h3 className="text-lg font-semibold mb-4">Available Coupons</h3>
//       <ul className="space-y-2">
//         {availableCoupons.length > 0 ? (
//           availableCoupons.map((c) => (
//             <li
//               key={c._id}
//               className="flex justify-between items-center border-b pb-1 cursor-pointer hover:bg-gray-100 p-2 rounded"
//               onClick={() => {
//                 setCouponCode(c.code); // auto-fill coupon code
//                 setShowCoupons(false); // close modal
//               }}
//             >
//               <div className="flex flex-col">
//                 <span className="font-medium">{c.code}</span>
//                 <span className="text-xs text-gray-500">
//                   Min. order: ₹{c.minOrderAmount?.toFixed(2) || 0}
//                 </span>
//               </div>
//               <span className="text-green-600">₹{c.discount}</span>
//             </li>
//           ))
//         ) : (
//           <li>No coupons available</li>
//         )}
//       </ul>
//       <button
//         onClick={() => setShowCoupons(false)}
//         className="mt-4 btn-primary w-full"
//       >
//         Close
//       </button>
//     </div>
//   </div>
// )}

//               {/* Price details */}
//               <div className="space-y-3 text-sm">
//                 <div className="flex justify-between">
//                   <span className="text-gray-600">
//                     Subtotal ({totalItems} items)
//                   </span>
//                   <span className="font-medium">
//                     ₹{totalAmount.toFixed(2)}
//                   </span>
//                 </div>

//                 <div className="flex justify-between">
//                   <span className="text-gray-600">Delivery</span>
//                   <span className={`font-medium ${deliveryCharge === 0 ? 'text-green-600' : ''}`}>
//                     {deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}
//                   </span>
//                 </div>

//                 {discount > 0 && (
//                   <div className="flex justify-between text-green-600">
//                     <span>Coupon ({appliedCoupon?.code})</span>
//                     <span>- ₹{discount.toFixed(2)}</span>
//                   </div>
//                 )}

//                 {totalAmount < 500 && (
//                   <p className="text-xs text-primary-600 bg-primary-50 p-2 rounded">
//                     Add ₹{(500 - totalAmount).toFixed(2)} more for free delivery
//                   </p>
//                 )}

//                 <hr />

//                 <div className="flex justify-between text-base">
//                   <span className="font-semibold">Total</span>
//                   <span className="font-bold text-gray-900">
//                     ₹{grandTotal.toFixed(2)}
//                   </span>
//                 </div>
//               </div>

//               {/* ✅ Checkout */}
//               <button
//                 onClick={() =>
//                   navigate('/checkout', {
//                     state: { items, totalAmount, discount, appliedCoupon }
//                   })
//                 }
//                 className="btn-primary w-full mt-6"
//               >
//                 Proceed to Checkout
//               </button>

//               <Link
//                 to="/products"
//                 className="block text-center text-sm text-primary-600 hover:underline mt-3"
//               >
//                 Continue Shopping
//               </Link>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default Cart;
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCart, clearCart } from '../store/slices/cartSlice';
import { couponAPI } from '../api/axios';
import CartItem from '../components/cart/CartItem';
import Loader from '../components/common/Loader';
import { HiOutlineShoppingCart, HiOutlineTrash } from 'react-icons/hi';

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, totalAmount, totalItems, loading } = useSelector((state) => state.cart);

  // Coupon states
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [couponMsg, setCouponMsg] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [availableCoupons, setAvailableCoupons] = useState([]);
  const [showCoupons, setShowCoupons] = useState(false);

  useEffect(() => {
    dispatch(fetchCart());
  }, [dispatch]);

  // Delivery charge
  const deliveryCharge = totalAmount >= 500 ? 0 : 40;
  const grandTotal = totalAmount + deliveryCharge - discount;

  // Apply coupon
  const applyCoupon = async () => {
    if (!couponCode) {
      setCouponMsg('Enter coupon code');
      return;
    }

    try {
      const res = await couponAPI.validateCoupon({
        code: couponCode,
        orderAmount: totalAmount
      });
      const data = res.data.data;
      setDiscount(data.discount);
      setAppliedCoupon(data);
      setCouponMsg(`✅ ${data.code} applied. You saved ₹${data.discount}`);
    } catch (error) {
      setDiscount(0);
      setAppliedCoupon(null);
      setCouponMsg(error.response?.data?.message || 'Invalid coupon ❌');
    }
  };

  // Fetch all coupons
  const fetchAllCoupons = async () => {
    try {
      const res = await couponAPI.getAllCouponsForUser();
      setAvailableCoupons(res.data.data);
      setShowCoupons(true);
    } catch (error) {
      console.error('Error fetching coupons:', error);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Shopping Cart</h1>

      {items.length === 0 ? (
        <div className="text-center py-16">
          <HiOutlineShoppingCart className="w-20 h-20 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Your cart is empty</h2>
          <p className="text-gray-500 mb-6">Add some products to get started</p>
          <Link to="/products" className="btn-primary">Browse Products</Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-500">{totalItems} items in cart</span>
              <button
                onClick={() => dispatch(clearCart())}
                className="text-sm text-red-500 hover:text-red-700 flex items-center gap-1"
              >
                <HiOutlineTrash className="w-4 h-4" />
                Clear all
              </button>
            </div>

            {items.map((item) => (
              <CartItem key={item._id} item={item} />
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="card p-5 sticky top-28">
              <h3 className="font-semibold text-gray-900 mb-4">Order Summary</h3>

              {/* Coupon UI */}
              <div className="mb-4">
                <div className="flex gap-2">
                  <input
                    value={couponCode}
                    onChange={(e) => {
                      setCouponCode(e.target.value.toUpperCase());
                      setDiscount(0);
                      setAppliedCoupon(null);
                      setCouponMsg('');
                    }}
                    placeholder="Enter coupon"
                    className="border p-2 flex-1 rounded"
                  />
                  <button onClick={applyCoupon} className="bg-green-600 text-white px-4 rounded">
                    Apply
                  </button>
                </div>

                {/* View All Coupons */}
                <button
                  onClick={fetchAllCoupons}
                  className="mt-2 text-sm text-blue-600 hover:underline"
                >
                  View All Coupons
                </button>

                {couponMsg && (
                  <p className={`text-sm mt-2 ${discount > 0 ? 'text-green-600' : 'text-red-500'}`}>
                    {couponMsg}
                  </p>
                )}
              </div>

              {/* Coupon Modal */}
              {showCoupons && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                  <div className="bg-white rounded p-6 w-96 max-h-[80vh] overflow-auto">
                    <h3 className="text-lg font-semibold mb-4">Available Coupons</h3>
                    <ul className="space-y-2">
                      {availableCoupons.length > 0 ? (
                        availableCoupons.map((c) => (
                          <li
                            key={c._id}
                            className="flex justify-between items-center border-b pb-1 cursor-pointer hover:bg-gray-100 p-2 rounded"
                            onClick={() => {
                              setCouponCode(c.code);
                              setShowCoupons(false);
                            }}
                          >
                            <div className="flex flex-col">
                              <span className="font-medium">{c.code}</span>
                              <span className="text-xs text-gray-500">
                                Min. order: ₹{c.minOrderAmount?.toFixed(2) || 0}
                              </span>
                            </div>
                            <span className="text-green-600">₹{c.discount}</span>
                          </li>
                        ))
                      ) : (
                        <li>No coupons available</li>
                      )}
                    </ul>
                    <button
                      onClick={() => setShowCoupons(false)}
                      className="mt-4 btn-primary w-full"
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}

              {/* Price details */}
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal ({totalItems} items)</span>
                  <span className="font-medium">₹{totalAmount.toFixed(2)}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-600">Delivery</span>
                  <span className={`font-medium ${deliveryCharge === 0 ? 'text-green-600' : ''}`}>
                    {deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}
                  </span>
                </div>

                {discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Coupon ({appliedCoupon?.code})</span>
                    <span>- ₹{discount.toFixed(2)}</span>
                  </div>
                )}

                {totalAmount < 500 && (
                  <p className="text-xs text-primary-600 bg-primary-50 p-2 rounded">
                    Add ₹{(500 - totalAmount).toFixed(2)} more for free delivery
                  </p>
                )}

                <hr />

                <div className="flex justify-between text-base">
                  <span className="font-semibold">Total</span>
                  <span className="font-bold text-gray-900">₹{grandTotal.toFixed(2)}</span>
                </div>
              </div>

              {/* Checkout */}
              <button
                onClick={() =>
                  navigate('/checkout', {
                    state: { items, totalAmount, discount, appliedCoupon }
                  })
                }
                className="btn-primary w-full mt-6"
              >
                Proceed to Checkout
              </button>

              <Link
                to="/products"
                className="block text-center text-sm text-primary-600 hover:underline mt-3"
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

export default Cart;