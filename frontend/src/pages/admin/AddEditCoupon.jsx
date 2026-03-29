import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { couponAPI } from '../../api/axios';

const AddEditCoupon = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [form, setForm] = useState({
    code: '',
    discountType: 'percentage',
    discountValue: '',
    minOrderAmount: '',
    validFrom: '',
    validUntil: '',
  });

  const isEdit = !!id;

  // ✅ FETCH COUPON (EDIT MODE)
  useEffect(() => {
    if (!isEdit) return;

    const fetchCoupon = async () => {
      try {
        const res = await couponAPI.getCouponById(id);
        const data = res.data.data;

        setForm({
          code: data.code || '',
          discountType: data.discountType || 'percentage',
          discountValue: data.discountValue || '',
          minOrderAmount: data.minOrderAmount || '',
          validFrom: data.validFrom?.slice(0, 10) || '',
          validUntil: data.validUntil?.slice(0, 10) || '',
        });

      } catch (err) {
        console.error(err);
        alert('Failed to load coupon ❌');
      }
    };

    fetchCoupon();
  }, [id]);

  // ✅ HANDLE INPUT
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm({
      ...form,
      [name]: value,
    });
  };

  // ✅ SUBMIT
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.code || !form.discountValue || !form.validFrom || !form.validUntil) {
      return alert('Please fill all required fields ❌');
    }

    if (form.discountType === 'percentage' && form.discountValue > 100) {
      return alert('Percentage cannot be more than 100 ❌');
    }

    try {
      const payload = {
        code: form.code.toUpperCase(),
        discountType: form.discountType,
        discountValue: Number(form.discountValue),
        minOrderAmount: form.minOrderAmount ? Number(form.minOrderAmount) : 0,
        validFrom: new Date(form.validFrom),
        validUntil: new Date(form.validUntil),
      };

      if (isEdit) {
        await couponAPI.updateCoupon(id, payload);
        alert('Coupon updated successfully ✅');
      } else {
        await couponAPI.createCoupon(payload);
        alert('Coupon created successfully ✅');
      }

      navigate('/admin/coupons');

    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Something went wrong ❌');
    }
  };

  return (
    <div className="max-w-xl mx-auto p-6">

      <h1 className="text-2xl font-bold mb-5">
        {isEdit ? 'Edit Coupon' : 'Add Coupon'}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-4">

        {/* CODE */}
        <input
          type="text"
          name="code"
          placeholder="Coupon Code (e.g. SAVE10)"
          value={form.code}
          onChange={handleChange}
          className="w-full border p-2 rounded"
          required
        />

        {/* TYPE */}
        <select
          name="discountType"
          value={form.discountType}
          onChange={handleChange}
          className="w-full border p-2 rounded"
        >
          <option value="percentage">Percentage (%)</option>
          <option value="fixed">Fixed (₹)</option>
        </select>

        {/* VALUE */}
        <input
          type="number"
          name="discountValue"
          placeholder="Discount Value"
          value={form.discountValue}
          onChange={handleChange}
          className="w-full border p-2 rounded"
          required
        />

        {/* MIN ORDER */}
        <input
          type="number"
          name="minOrderAmount"
          placeholder="Minimum Order Amount (optional)"
          value={form.minOrderAmount}
          onChange={handleChange}
          className="w-full border p-2 rounded"
        />

        {/* VALID FROM */}
        <input
          type="date"
          name="validFrom"
          value={form.validFrom}
          onChange={handleChange}
          className="w-full border p-2 rounded"
          placeholder='Valid From'
          required
        />

        {/* VALID UNTIL */}
        <input
          type="date"
          name="validUntil"
          value={form.validUntil}
          onChange={handleChange}
          className="w-full border p-2 rounded"
          placeholder='Valid Until'
          required
        />

        {/* SUBMIT */}
        <button className="btn-primary w-full">
          {isEdit ? 'Update Coupon' : 'Create Coupon'}
        </button>

      </form>
    </div>
  );
};

export default AddEditCoupon;