import { useEffect, useState } from 'react';
import { orderAPI } from '../../api/axios';
import Loader from '../../components/common/Loader';
import toast from 'react-hot-toast';
import { io } from 'socket.io-client';

const statusColors = {
  placed: 'bg-blue-100 text-blue-700',
  confirmed: 'bg-indigo-100 text-indigo-700',
  packed: 'bg-purple-100 text-purple-700',
  shipped: 'bg-cyan-100 text-cyan-700',
  out_for_delivery: 'bg-teal-100 text-teal-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

const statusFlow = ['placed', 'confirmed', 'packed', 'shipped', 'out_for_delivery', 'delivered'];

const ManageOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const params = { page, limit: 20 };
      if (statusFilter) params.status = statusFilter;
      if (search) params.search = search;
      const res = await orderAPI.getAllOrders(params);
      setOrders(res.data.data);
      setPagination(res.data.pagination);
    } catch (error) {
      toast.error('Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [page, statusFilter]);

  useEffect(() => {
    const socket = io('http://localhost:5001');
    socket.emit('join_admin_room');
    socket.on('new_order', () => fetchOrders());
    socket.on('order_status_updated', () => fetchOrders());
    return () => socket.disconnect();
  }, []);

  const handleUpdateStatus = async (orderId, currentStatus) => {
    const currentIdx = statusFlow.indexOf(currentStatus);
    if (currentIdx === -1 || currentIdx >= statusFlow.length - 1) return;

    const nextStatus = statusFlow[currentIdx + 1];
    try {
      await orderAPI.updateStatus(orderId, { status: nextStatus });
      toast.success(`Order updated to ${nextStatus.replace(/_/g, ' ')}`);
      fetchOrders();
    } catch (error) {
      toast.error('Update failed');
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchOrders();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Manage Orders</h1>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <form onSubmit={handleSearch} className="flex-1">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order number..."
            className="input-field"
          />
        </form>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="input-field w-auto"
        >
          <option value="">All Status</option>
          {statusFlow.map((s) => (
            <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
          ))}
          <option value="cancelled">cancelled</option>
        </select>
      </div>

      {loading ? (
        <Loader />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left p-3 font-medium text-gray-600">Order #</th>
                <th className="text-left p-3 font-medium text-gray-600">Customer</th>
                <th className="text-left p-3 font-medium text-gray-600">Items</th>
                <th className="text-left p-3 font-medium text-gray-600">Amount</th>
                <th className="text-left p-3 font-medium text-gray-600">Payment</th>
                <th className="text-left p-3 font-medium text-gray-600">Status</th>
                <th className="text-left p-3 font-medium text-gray-600">Date</th>
                <th className="text-right p-3 font-medium text-gray-600">Action</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const currentIdx = statusFlow.indexOf(order.status);
                const canAdvance = currentIdx >= 0 && currentIdx < statusFlow.length - 1;
                const nextStatus = canAdvance ? statusFlow[currentIdx + 1] : null;

                return (
                  <tr key={order._id} className="border-b hover:bg-gray-50">
                    <td className="p-3 font-medium text-sm">{order.orderNumber}</td>
                    <td className="p-3">
                      <p className="font-medium">{order.user?.name || 'N/A'}</p>
                      <p className="text-xs text-gray-500">{order.user?.phone}</p>
                    </td>
                    <td className="p-3">{order.items?.length || 0}</td>
                    <td className="p-3 font-medium">₹{order.totalAmount?.toFixed(2)}</td>
                    <td className="p-3">
                      <span className={`badge ${order.paymentStatus === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'} capitalize`}>
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className={`badge ${statusColors[order.status] || 'bg-gray-100 text-gray-700'} capitalize`}>
                        {order.status?.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="p-3 text-gray-500 whitespace-nowrap">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-3 text-right">
                      {canAdvance && (
                        <button
                          onClick={() => handleUpdateStatus(order._id, order.status)}
                          className="text-xs btn-primary py-1.5 px-3"
                        >
                          Mark {nextStatus.replace(/_/g, ' ')}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
              {orders.length === 0 && (
                <tr><td colSpan={8} className="p-8 text-center text-gray-500">No orders found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.pages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <button
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page <= 1}
            className="btn-secondary text-sm py-2 px-3"
          >
            Previous
          </button>
          <span className="flex items-center text-sm text-gray-600">
            Page {page} of {pagination.pages}
          </span>
          <button
            onClick={() => setPage(Math.min(pagination.pages, page + 1))}
            disabled={page >= pagination.pages}
            className="btn-secondary text-sm py-2 px-3"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default ManageOrders;
