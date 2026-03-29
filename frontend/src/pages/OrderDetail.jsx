import { useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOrder, cancelOrder } from '../store/slices/orderSlice';
import { paymentAPI } from '../api/axios';
import Loader from '../components/common/Loader';
import ErrorMessage from '../components/common/ErrorMessage';
import { HiOutlineChevronLeft, HiOutlineCheck } from 'react-icons/hi';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';

const statusSteps = ['placed', 'confirmed', 'packed', 'shipped', 'out_for_delivery', 'delivered'];

const OrderDetail = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();
  const { currentOrder: order, loading, error } = useSelector((state) => state.orders);
  const { user } = useSelector((state) => state.auth);

  // Verify Stripe payment when redirected back from checkout
  useEffect(() => {
    const paymentStatus = searchParams.get('payment');
    if (paymentStatus === 'success') {
      paymentAPI.verifyPayment({ orderId: id }).then(() => {
        toast.success('Payment successful!');
        dispatch(fetchOrder(id));
      }).catch(() => {
        toast.error('Payment verification pending. It will be updated shortly.');
      });
    } else if (paymentStatus === 'cancelled') {
      toast.error('Payment was cancelled');
    }
  }, [searchParams, id, dispatch]);

  useEffect(() => {
    dispatch(fetchOrder(id));

    // Connect to Socket.io for real-time updates
    const socket = io('http://localhost:5001');
    socket.emit('join_user_room', user?._id);
    socket.emit('track_order', id);

    socket.on('order_status_updated', (data) => {
      if (data.orderId === id) {
        dispatch(fetchOrder(id));
      }
    });

    return () => socket.disconnect();
  }, [dispatch, id, user]);

  const handleCancel = () => {
    if (window.confirm('Are you sure you want to cancel this order?')) {
      dispatch(cancelOrder({ id: order._id, reason: 'Cancelled by user' }));
    }
  };

  if (loading) return <Loader />;
  if (error) return <ErrorMessage message={error} />;
  if (!order) return <ErrorMessage message="Order not found" />;

  const currentStepIndex = statusSteps.indexOf(order.status);
  const isCancelled = order.status === 'cancelled';

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <Link to="/orders" className="flex items-center gap-1 text-sm text-gray-500 hover:text-primary-600 mb-1">
            <HiOutlineChevronLeft className="w-4 h-4" /> Back to Orders
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Order #{order.orderNumber}</h1>
          <p className="text-sm text-gray-500">
            Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
            })}
          </p>
        </div>
        {!isCancelled && !['delivered'].includes(order.status) && (
          <button onClick={handleCancel} className="btn-danger text-sm py-2 px-4">
            Cancel Order
          </button>
        )}
      </div>

      {/* Order Status Tracker */}
      {!isCancelled ? (
        <div className="card p-5 mb-6">
          <h2 className="font-semibold mb-6">Order Status</h2>
          <div className="flex items-center justify-between relative">
            {/* Progress line */}
            <div className="absolute top-4 left-0 right-0 h-0.5 bg-gray-200">
              <div
                className="h-full bg-primary-600 transition-all duration-500"
                style={{ width: `${(currentStepIndex / (statusSteps.length - 1)) * 100}%` }}
              />
            </div>

            {statusSteps.map((step, idx) => (
              <div key={step} className="relative flex flex-col items-center z-10">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                    idx <= currentStepIndex
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-200 text-gray-500'
                  }`}
                >
                  {idx <= currentStepIndex ? <HiOutlineCheck className="w-4 h-4" /> : idx + 1}
                </div>
                <span className="text-xs text-gray-600 mt-2 capitalize whitespace-nowrap">
                  {step.replace(/_/g, ' ')}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="card p-5 mb-6 bg-red-50 border-red-200">
          <p className="font-semibold text-red-700">Order Cancelled</p>
          <p className="text-sm text-red-600 mt-1">{order.cancelReason || 'This order has been cancelled'}</p>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {/* Order Items */}
        <div className="card p-5">
          <h2 className="font-semibold mb-4">Items ({order.items.length})</h2>
          <div className="space-y-3">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <img
                  src={item.image || 'https://via.placeholder.com/60x60?text=Item'}
                  alt={item.name}
                  className="w-14 h-14 rounded-lg object-cover"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
                  <p className="text-xs text-gray-500">{item.unit} x {item.quantity}</p>
                </div>
                <span className="text-sm font-medium">₹{(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Order Summary & Address */}
        <div className="space-y-6">
          {/* Delivery Address */}
          <div className="card p-5">
            <h2 className="font-semibold mb-3">Delivery Address</h2>
            <p className="text-sm font-medium text-gray-900">{order.shippingAddress?.fullName}</p>
            <p className="text-sm text-gray-600 mt-1">
              {order.shippingAddress?.addressLine1}
              {order.shippingAddress?.addressLine2 && `, ${order.shippingAddress.addressLine2}`}
            </p>
            <p className="text-sm text-gray-600">
              {order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}
            </p>
            <p className="text-sm text-gray-500 mt-1">Phone: {order.shippingAddress?.phone}</p>
          </div>

          {/* Payment Summary */}
          <div className="card p-5">
            <h2 className="font-semibold mb-3">Payment Details</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Items Total</span>
                <span>₹{order.itemsTotal?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Delivery</span>
                <span>{order.deliveryCharge === 0 ? 'FREE' : `₹${order.deliveryCharge}`}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount {order.couponCode && `(${order.couponCode})`}</span>
                  <span>-₹{order.discount.toFixed(2)}</span>
                </div>
              )}
              <hr />
              <div className="flex justify-between font-bold text-base">
                <span>Total</span>
                <span>₹{order.totalAmount?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between mt-2">
                <span className="text-gray-600">Payment Method</span>
                <span className="capitalize">{order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Payment Status</span>
                <span className={`font-medium capitalize ${order.paymentStatus === 'paid' ? 'text-green-600' : 'text-yellow-600'}`}>
                  {order.paymentStatus}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
