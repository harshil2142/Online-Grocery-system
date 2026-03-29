import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { createOrder } from '../store/slices/orderSlice';
import { fetchCart } from '../store/slices/cartSlice';
import { fetchProfile, addAddress } from '../store/slices/authSlice';
import { couponAPI, paymentAPI } from '../api/axios';
import toast from 'react-hot-toast';
import Loader from '../components/common/Loader';
import { HiOutlineCheck, HiOutlineTag } from 'react-icons/hi';

const Checkout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { items, totalAmount } = useSelector((state) => state.cart);
  const { profile } = useSelector((state) => state.auth);
  const { loading: orderLoading } = useSelector((state) => state.orders);

  // Preload coupon from cart
  const { discount: cartDiscount, appliedCoupon: cartAppliedCoupon } = location.state || {};

  const [selectedAddress, setSelectedAddress] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [couponCode, setCouponCode] = useState(cartAppliedCoupon?.code || '');
  const [couponDiscount, setCouponDiscount] = useState(cartDiscount || 0);
  const [couponApplied, setCouponApplied] = useState(!!cartAppliedCoupon);
  const [appliedCoupon, setAppliedCoupon] = useState(cartAppliedCoupon || null);
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    label: 'Home', fullName: '', phone: '', addressLine1: '', addressLine2: '',
    city: '', state: '', pincode: '', isDefault: false,
  });
  const [availableCoupons, setAvailableCoupons] = useState([]);
  const [showCoupons, setShowCoupons] = useState(false);

  useEffect(() => {
    dispatch(fetchProfile());
    dispatch(fetchCart());
  }, [dispatch]);

  useEffect(() => {
    if (profile?.addresses?.length > 0 && !selectedAddress) {
      const defaultAddr = profile.addresses.find((a) => a.isDefault) || profile.addresses[0];
      setSelectedAddress(defaultAddr._id);
    }
  }, [profile]); // eslint-disable-line

  useEffect(() => {
    if (items.length === 0 && !orderLoading) navigate('/cart');
  }, [items, navigate, orderLoading]);

  const deliveryCharge = totalAmount >= 500 ? 0 : 40;
  const grandTotal = totalAmount + deliveryCharge - couponDiscount;

  const fetchAllCoupons = async () => {
    try {
      const res = await couponAPI.getAllCouponsForUser();
      setAvailableCoupons(res.data.data);
      setShowCoupons(true);
    } catch (error) {
      console.error('Error fetching coupons:', error);
    }
  };

  const handleApplyCoupon = async () => {
    if (!couponCode) return;
    try {
      const res = await couponAPI.validateCoupon({ code: couponCode, orderAmount: totalAmount });
      setCouponDiscount(res.data.data.discount);
      setAppliedCoupon(res.data.data);
      setCouponApplied(true);
      toast.success(`Coupon applied! You save ₹${res.data.data.discount}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Invalid coupon');
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const result = await dispatch(addAddress(newAddress)).unwrap();
      setShowAddAddress(false);
      setNewAddress({ label: 'Home', fullName: '', phone: '', addressLine1: '', addressLine2: '', city: '', state: '', pincode: '', isDefault: false });
      if (result && result.length > 0) setSelectedAddress(result[result.length - 1]._id);
      dispatch(fetchProfile());
      toast.success('Address added');
    } catch (err) {
      toast.error(err || 'Failed to add address');
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      toast.error('Please select a delivery address');
      return;
    }

    const address = profile.addresses.find((a) => a._id === selectedAddress);

    const orderData = {
      shippingAddress: address,
      paymentMethod,
      couponCode: couponApplied ? couponCode : undefined,
    };

    if (paymentMethod === 'stripe') {
      try {
        const result = await dispatch(createOrder(orderData)).unwrap();
        const paymentRes = await paymentAPI.createCheckoutSession({ orderId: result._id });
        window.location.href = paymentRes.data.data.url;
      } catch (error) {
        toast.error('Payment initialization failed');
      }
    } else {
      const result = await dispatch(createOrder(orderData)).unwrap();
      navigate(`/orders/${result._id}`);
    }
  };

  if (!profile) return <Loader />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Checkout</h1>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Delivery Address */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900">Delivery Address</h2>
              <button onClick={() => setShowAddAddress(!showAddAddress)} className="text-sm text-primary-600 hover:underline">
                {showAddAddress ? 'Cancel' : '+ Add New'}
              </button>
            </div>

            {showAddAddress && (
              <form onSubmit={handleAddAddress} className="grid grid-cols-2 gap-3 mb-4 p-4 bg-gray-50 rounded-lg">
                <input name="fullName" value={newAddress.fullName} onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })} placeholder="Full Name" className="input-field text-sm" required />
                <input name="phone" value={newAddress.phone} onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })} placeholder="Phone" className="input-field text-sm" required />
                <input name="addressLine1" value={newAddress.addressLine1} onChange={(e) => setNewAddress({ ...newAddress, addressLine1: e.target.value })} placeholder="Address Line 1" className="input-field text-sm col-span-2" required />
                <input name="city" value={newAddress.city} onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })} placeholder="City" className="input-field text-sm" required />
                <input name="state" value={newAddress.state} onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })} placeholder="State" className="input-field text-sm" required />
                <input name="pincode" value={newAddress.pincode} onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })} placeholder="Pincode" className="input-field text-sm" required />
                <button type="submit" className="btn-primary text-sm col-span-2">Save Address</button>
              </form>
            )}

            <div className="space-y-3">
              {profile.addresses?.map((addr) => (
                <label
                  key={addr._id}
                  className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${selectedAddress === addr._id ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'}`}
                >
                  <input type="radio" name="address" checked={selectedAddress === addr._id} onChange={() => setSelectedAddress(addr._id)} className="mt-1 accent-primary-600"/>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">{addr.fullName}</span>
                      <span className="badge bg-gray-100 text-gray-600">{addr.label}</span>
                    </div>
                    <p className="text-sm text-gray-600 mt-0.5">{addr.addressLine1}, {addr.city}, {addr.state} - {addr.pincode}</p>
                    <p className="text-xs text-gray-500 mt-0.5">Phone: {addr.phone}</p>
                  </div>
                </label>
              ))}
              {(!profile.addresses || profile.addresses.length === 0) && !showAddAddress && (
                <p className="text-sm text-gray-500 text-center py-4">No addresses saved. Add one above.</p>
              )}
            </div>
          </div>

          {/* Payment Method */}
          <div className="card p-5">
            <h2 className="font-semibold text-gray-900 mb-4">Payment Method</h2>
            <div className="space-y-3">
              {[
                { value: 'cod', label: 'Cash on Delivery', desc: 'Pay when your order arrives' },
                { value: 'stripe', label: 'Pay Online (Stripe)', desc: 'Credit/Debit Card via Stripe (Test Mode)' },
              ].map((method) => (
                <label
                  key={method.value}
                  className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${paymentMethod === method.value ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'}`}
                >
                  <input type="radio" name="payment" value={method.value} checked={paymentMethod === method.value} onChange={(e) => setPaymentMethod(e.target.value)} className="mt-0.5 accent-primary-600"/>
                  <div>
                    <span className="font-medium text-sm">{method.label}</span>
                    <p className="text-xs text-gray-500">{method.desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="card p-5 sticky top-28">
            <h3 className="font-semibold text-gray-900 mb-4">Order Summary</h3>

            <div className="max-h-48 overflow-y-auto space-y-2 mb-4">
              {items.map((item) => (
                <div key={item._id} className="flex justify-between text-sm">
                  <span className="text-gray-600 truncate flex-1 mr-2">{item.product?.name} x{item.quantity}</span>
                  <span className="font-medium whitespace-nowrap">₹{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            {/* Coupon */}
            <div className="mb-4">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <HiOutlineTag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => { 
                      setCouponCode(e.target.value.toUpperCase()); 
                      if (!cartAppliedCoupon) {
                        setCouponApplied(false); 
                        setCouponDiscount(0); 
                        setAppliedCoupon(null);
                      }
                    }}
                    placeholder="Coupon code"
                    className="input-field pl-9 text-sm"
                    disabled={couponApplied}
                  />
                </div>
                <button onClick={handleApplyCoupon} disabled={couponApplied || !couponCode} className="btn-secondary text-sm py-2 px-3">
                  {couponApplied ? <HiOutlineCheck className="w-5 h-5 text-green-600" /> : 'Apply'}
                </button>
              </div>
              <button onClick={fetchAllCoupons} className="mt-2 text-sm text-blue-600 hover:underline">View All Coupons</button>
            </div>

            {/* Coupon Modal */}
            {showCoupons && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white rounded p-6 w-96 max-h-[80vh] overflow-auto">
                  <h3 className="text-lg font-semibold mb-4">Available Coupons</h3>
                  <ul className="space-y-2">
                    {availableCoupons.length > 0 ? (
                      availableCoupons.map((c) => (
                        <li key={c._id} className="flex justify-between items-center border-b pb-1 cursor-pointer hover:bg-gray-100 p-2 rounded"
                          onClick={() => {
                            setCouponCode(c.code);
                            setCouponApplied(false);
                            setCouponDiscount(0);
                            setAppliedCoupon(null);
                            setShowCoupons(false);
                          }}>
                          <div className="flex flex-col">
                            <span className="font-medium">{c.code}</span>
                            <span className="text-xs text-gray-500">Min. order: ₹{c.minOrderAmount?.toFixed(2) || 0}</span>
                          </div>
                          <span className="text-green-600">₹{c.discount}</span>
                        </li>
                      ))
                    ) : (<li>No coupons available</li>)}
                  </ul>
                  <button onClick={() => setShowCoupons(false)} className="mt-4 btn-primary w-full">Close</button>
                </div>
              </div>
            )}

            <div className="space-y-2 text-sm border-t pt-4">
              <div className="flex justify-between"><span className="text-gray-600">Subtotal</span><span>₹{totalAmount.toFixed(2)}</span></div>
              <div className="flex justify-between"><span className="text-gray-600">Delivery</span><span className={deliveryCharge === 0 ? 'text-green-600' : ''}>{deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}</span></div>
              {couponDiscount > 0 && <div className="flex justify-between text-green-600"><span>Coupon Discount</span><span>-₹{couponDiscount.toFixed(2)}</span></div>}
              <hr />
              <div className="flex justify-between text-base font-bold"><span>Total</span><span>₹{grandTotal.toFixed(2)}</span></div>
            </div>

            <button onClick={handlePlaceOrder} disabled={orderLoading || !selectedAddress} className="btn-primary w-full mt-6">
              {orderLoading ? 'Placing Order...' : `Place Order - ₹${grandTotal.toFixed(2)}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;