import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOrders } from '../store/slices/orderSlice';
import Loader from '../components/common/Loader';
import { HiOutlineShoppingBag, HiOutlineChevronRight } from 'react-icons/hi';

const statusColors = {
  placed: 'bg-blue-100 text-blue-700',
  confirmed: 'bg-indigo-100 text-indigo-700',
  packed: 'bg-purple-100 text-purple-700',
  shipped: 'bg-cyan-100 text-cyan-700',
  out_for_delivery: 'bg-teal-100 text-teal-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

const Orders = () => {
  const dispatch = useDispatch();
  const { items: orders, loading, pagination } = useSelector((state) => state.orders);

  useEffect(() => {
    dispatch(fetchOrders({}));
  }, [dispatch]);

  if (loading) return <Loader />;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Orders</h1>

      {orders.length === 0 ? (
        <div className="text-center py-16">
          <HiOutlineShoppingBag className="w-20 h-20 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">No orders yet</h2>
          <p className="text-gray-500 mb-6">Start shopping to see your orders here</p>
          <Link to="/products" className="btn-primary">Browse Products</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order._id}
              to={`/orders/${order._id}`}
              className="card p-4 hover:shadow-md transition-shadow block"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-semibold text-sm text-gray-900">
                    Order #{order.orderNumber}
                  </p>
                  <p className="text-xs text-gray-500">
                    {new Date(order.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric', month: 'short', year: 'numeric',
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`badge ${statusColors[order.status] || 'bg-gray-100 text-gray-700'} capitalize`}>
                    {order.status.replace(/_/g, ' ')}
                  </span>
                  <HiOutlineChevronRight className="w-5 h-5 text-gray-400" />
                </div>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {order.items.slice(0, 4).map((item, idx) => (
                  <img
                    key={idx}
                    src={item.image || 'https://via.placeholder.com/60x60?text=Item'}
                    alt={item.name}
                    className="w-12 h-12 rounded-lg object-cover border border-gray-100 shrink-0"
                  />
                ))}
                {order.items.length > 4 && (
                  <span className="text-xs text-gray-500 whitespace-nowrap">
                    +{order.items.length - 4} more
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between mt-3 pt-3 border-t">
                <span className="text-sm text-gray-500">
                  {order.items.reduce((sum, i) => sum + i.quantity, 0)} items
                </span>
                <span className="font-semibold text-gray-900">₹{order.totalAmount.toFixed(2)}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;
