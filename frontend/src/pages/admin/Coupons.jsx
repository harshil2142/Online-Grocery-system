
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { couponAPI } from '../../api/axios';
import { HiOutlineTrash, HiOutlinePencil } from 'react-icons/hi';


const Coupons = () => {
const navigate = useNavigate();
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(false);

  // ✅ Fetch coupons
  const fetchCoupons = async () => {
    try {
      setLoading(true);
      const res = await couponAPI.getCoupons();
      setCoupons(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  // ✅ DELETE COUPON
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this coupon?");
    if (!confirmDelete) return;

    try {
      await couponAPI.deleteCoupon(id);

      // remove from UI instantly
      setCoupons((prev) => prev.filter((c) => c._id !== id));

      alert("Coupon deleted successfully ✅");
    } catch (err) {
      console.error(err);
      alert("Failed to delete coupon ❌");
    }
  };

  return (
    <div className="p-6">

      {/* HEADER */}
      <div className="flex justify-between items-center mb-5">
        <h1 className="text-2xl font-bold">Manage Coupons</h1>

<button
  onClick={async () => {
    try {
      const res = await couponAPI.generateBulk({
        count: 3,
        discountType: "percentage",
        discountValue: 10, // ✅ FIXED (> 0)
        minOrderAmount: 0,
        validUntil: "2026-12-31"
      });

      alert("Coupons generated ✅");
      fetchCoupons();

    } catch (err) {
      console.log("ERROR:", err.response?.data); // ✅ DEBUG
      alert(err.response?.data?.message || "Error ❌");
    }
  }}
  className="btn-primary"
>
  ⚡ Generate Coupons
</button>
       <button
  onClick={() => navigate('/admin/add-coupon')}
  className="btn-primary"
>
  + Add Coupon
</button>
      </div>
      

      {/* TABLE */}
      <div className="bg-white rounded shadow overflow-x-auto">

        <table className="w-full text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3 text-left">Code</th>
              <th className="p-3 text-left">Discount</th>
              <th className="p-3 text-left">Min Order</th>
              <th className="p-3 text-left">Expiry</th>
              <th className="p-3 text-left">Actions</th>
            </tr>
          </thead>

          <tbody>
            {coupons.map((c) => (
              <tr key={c._id} className="border-b hover:bg-gray-50">

                <td className="p-3 font-semibold">{c.code}</td>

                <td className="p-3">
                  {c.discountType === 'percentage'
                    ? `${c.discountValue}%`
                    : `₹${c.discountValue}`}
                </td>

                <td className="p-3">
                  ₹{c.minOrderAmount || 0}
                </td>

                <td className="p-3 text-gray-500">
                  {new Date(c.validUntil).toLocaleDateString()}
                </td>

                {/* ACTIONS */}
                <td className="p-3 flex gap-3">

                  {/* EDIT (optional future) */}
                  
                 <button
                    onClick={() => navigate(`/admin/edit-coupon/${c._id}`)}
                    className="text-blue-500 hover:text-blue-700"
                    >
                    <HiOutlinePencil size={18} />
                    </button>

                  {/* DELETE */}
                  <button
                    onClick={() => handleDelete(c._id)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <HiOutlineTrash size={18} />
                  </button>

                </td>

              </tr>
            ))}

            {coupons.length === 0 && (
              <tr>
                <td colSpan="5" className="text-center p-6 text-gray-500">
                  No coupons found
                </td>
              </tr>
            )}

          </tbody>
        </table>

      </div>

    </div>
  );
};

export default Coupons;

