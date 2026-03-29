import { useEffect, useState } from "react";
import { couponAPI } from "../../api/axios";
import Loader from "../../components/common/Loader";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from "recharts";

const CouponAnalytics = () => {

  const [data, setData] = useState({
    totalCoupons: 0,
    totalUsage: 0,
    expiredCoupons: 0,
    mostUsed: []
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
  fetchAnalytics(); // initial fetch

  const interval = setInterval(() => {
    fetchAnalytics(); // fetch every 5 seconds
  }, 5000);

  return () => clearInterval(interval); // cleanup
}, []);

  const fetchAnalytics = async () => {
    try {
      // ✅ FIXED CALL
      const res = await couponAPI.getAnalytics();

      console.log("Analytics API:", res.data);

      setData(res.data.data || {});
    } catch (error) {
      console.error("Analytics error:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">

      <h1 className="text-2xl font-bold mb-6">
        📊 Coupon Analytics
      </h1>

      {/* STATS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="card p-5">
          <p>Total Coupons</p>
          <p className="font-bold">{data.totalCoupons}</p>
        </div>

        <div className="card p-5">
          <p>Total Usage</p>
          <p className="font-bold">{data.totalUsage}</p>
        </div>

        <div className="card p-5">
          <p>Expired Coupons</p>
          <p className="font-bold">{data.expiredCoupons}</p>
        </div>
      </div>

      {/* CHART */}
      <div className="card p-5 mb-8">
        <h2 className="mb-4 font-semibold">Top Used Coupons</h2>

        <ResponsiveContainer width="100%" height={320}>
  <BarChart
    data={data.mostUsed}
    margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
  >
    {/* Gradient Color */}
    <defs>
      <linearGradient id="colorBar" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#6366F1" stopOpacity={1} />
        <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0.8} />
      </linearGradient>
    </defs>

    {/* Grid */}
    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />

    {/* Axis */}
    <XAxis
      dataKey="code"
      tick={{ fill: "#6b7280", fontSize: 12 }}
      axisLine={false}
      tickLine={false}
    />

    <YAxis
      tick={{ fill: "#6b7280", fontSize: 12 }}
      axisLine={false}
      tickLine={false}
    />

    {/* Tooltip */}
    <Tooltip
      contentStyle={{
        backgroundColor: "#111827",
        border: "none",
        borderRadius: "8px",
        color: "#fff"
      }}
      cursor={{ fill: "rgba(99,102,241,0.1)" }}
    />

    {/* Bar */}
    <Bar
      dataKey="usedCount"
      fill="url(#colorBar)"
      radius={[8, 8, 0, 0]}
      barSize={40}
    />
  </BarChart>
</ResponsiveContainer>  
      </div>

      {/* TABLE */}
      <div className="card">
        <h2 className="p-5 border-b">Coupon Usage</h2>

        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className="p-3 text-left">Code</th>
              <th className="p-3 text-left">Usage</th>
            </tr>
          </thead>

          <tbody>
            {data.mostUsed.length > 0 ? (
              data.mostUsed.map((c, i) => (
                <tr key={i}>
                  <td className="p-3">{c.code}</td>
                  <td className="p-3">{c.usedCount}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="2" className="text-center p-4">
                  No data
                </td>
              </tr>
            )}
          </tbody>
        </table>

      </div>
    </div>
  );
};

export default CouponAnalytics;