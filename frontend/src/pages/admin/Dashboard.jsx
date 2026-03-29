import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { orderAPI, productAPI, categoryAPI, couponAPI } from '../../api/axios';
import Loader from '../../components/common/Loader';
import {
  HiOutlineShoppingBag, HiOutlineCube, HiOutlineCurrencyRupee,
  HiOutlineUsers, HiOutlineChevronRight, HiOutlineTicket
} from 'react-icons/hi';

const Dashboard = () => {

  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [recentCoupons, setRecentCoupons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {

        const [
          ordersRes,
          productsRes,
          categoriesRes,
          couponsRes
        ] = await Promise.all([
          orderAPI.getAllOrders({ limit: 5 }),
          productAPI.getProducts({ limit: 1 }),
          categoryAPI.getCategories(),
          couponAPI.getCoupons() // ✅ GET ALL COUPONS
        ]);

        setRecentOrders(ordersRes.data.data);
        setRecentCoupons(couponsRes.data.data?.slice(0, 5) || []);

        setStats({
          totalOrders: ordersRes.data.pagination?.total || 0,
          totalProducts: productsRes.data.pagination?.total || 0,
          totalCategories: categoriesRes.data.data?.length || 0,
          totalCoupons: couponsRes.data.data?.length || 0, // ✅ NEW
          revenue: ordersRes.data.data?.reduce(
            (sum, o) => sum + (o.totalAmount || 0), 0
          ) || 0,
        });

      } catch (error) {
        console.error('Dashboard fetch error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return <Loader />;

  const statCards = [
    { label: 'Total Orders', value: stats?.totalOrders, icon: HiOutlineShoppingBag, color: 'bg-blue-500' },
    { label: 'Products', value: stats?.totalProducts, icon: HiOutlineCube, color: 'bg-emerald-500' },
    { label: 'Categories', value: stats?.totalCategories, icon: HiOutlineUsers, color: 'bg-purple-500' },
    { label: 'Coupons', value: stats?.totalCoupons, icon: HiOutlineTicket, color: 'bg-orange-500' }, // ✅ NEW
    { label: 'Revenue', value: `₹${stats?.revenue?.toLocaleString()}`, icon: HiOutlineCurrencyRupee, color: 'bg-teal-500' },
  ];

  const statusColors = {
    placed: 'bg-blue-100 text-blue-700',
    confirmed: 'bg-indigo-100 text-indigo-700',
    packed: 'bg-purple-100 text-purple-700',
    shipped: 'bg-cyan-100 text-cyan-700',
    delivered: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">

      {/* HEADER */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>

        <div className="flex gap-3">
          <Link to="/admin/products" className="btn-primary text-sm py-2">Manage Products</Link>
          <Link to="/admin/orders" className="btn-secondary text-sm py-2">Manage Orders</Link>
          <Link to="/admin/add-blog" className="btn-primary text-sm py-2">Add Blog</Link>
          <Link to="/admin/blogs" className="btn-secondary text-sm py-2">Manage Blogs</Link>
          <Link to="/admin/coupons" className="btn-primary text-sm py-2">Manage Coupons</Link>
          <Link to="/admin/coupon-analytics" className="btn-secondary text-sm py-2"> Coupon Analytics</Link>
        </div>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {statCards.map((stat) => (
          <div key={stat.label} className="card p-5">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-500">{stat.label}</p>
                <p className="text-xl font-bold text-gray-900">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* RECENT ORDERS */}
      <div className="card mb-6">
        <div className="flex items-center justify-between p-5 border-b">
          <h2 className="font-semibold text-gray-900">Recent Orders</h2>
          <Link to="/admin/orders" className="text-sm text-primary-600 flex items-center gap-1">
            View All <HiOutlineChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="p-3 text-left">Order #</th>
              <th className="p-3 text-left">Customer</th>
              <th className="p-3 text-left">Amount</th>
              <th className="p-3 text-left">Status</th>
              <th className="p-3 text-left">Date</th>
            </tr>
          </thead>

          <tbody>
            {recentOrders.map((order) => (
              <tr key={order._id} className="border-b">
                <td className="p-3">{order.orderNumber}</td>
                <td className="p-3">{order.user?.name}</td>
                <td className="p-3">₹{order.totalAmount?.toFixed(2)}</td>
                <td className="p-3">
                  <span className={`badge ${statusColors[order.status]}`}>
                    {order.status}
                  </span>
                </td>
                <td className="p-3">
                  {new Date(order.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ✅ RECENT COUPONS */}
      <div className="card">
        <div className="flex items-center justify-between p-5 border-b">
          <h2 className="font-semibold text-gray-900">Recent Coupons</h2>
          <Link to="/admin/coupons" className="text-sm text-primary-600 flex items-center gap-1">
            View All <HiOutlineChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="p-5 space-y-3">
          {recentCoupons.map((coupon) => (
            <div key={coupon._id} className="flex justify-between border p-3 rounded">
              <div>
                <p className="font-semibold">{coupon.code}</p>
                <p className="text-sm text-gray-500">
                  {coupon.discountType === 'percentage'
                    ? `${coupon.discountValue}% OFF`
                    : `₹${coupon.discountValue} OFF`}
                </p>
              </div>

              <span className="text-xs text-gray-400">
                Exp: {new Date(coupon.validUntil).toLocaleDateString()}
              </span>
            </div>
          ))}

          {recentCoupons.length === 0 && (
            <p className="text-gray-500 text-center">No coupons found</p>
          )}
        </div>
      </div>

    </div>
  );
};

export default Dashboard;