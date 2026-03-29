import { useState } from "react";
import { couponAPI } from "../api/axios";

const ApplyCoupon = ({ orderAmount, setDiscount }) => {

  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");

  const applyCoupon = async () => {
    try {
      const res = await couponAPI.validateCoupon({
        code,
        orderAmount
      });

      const data = res.data.data;

      setDiscount(data.discount);
      setMessage(`✅ Discount ₹${data.discount} applied`);

    } catch (error) {
      setDiscount(0);

      setMessage(
        error.response?.data?.message || "Invalid coupon"
      );
    }
  };

  return (
    <div className="border p-4 rounded">

      <h3 className="font-semibold mb-2">Apply Coupon</h3>

      <div className="flex gap-2">
        <input
          value={code}
          onChange={(e)=>setCode(e.target.value)}
          placeholder="Enter coupon code"
          className="border p-2 flex-1"
        />

        <button
          onClick={applyCoupon}
          className="bg-green-600 text-white px-4"
        >
          Apply
        </button>
      </div>

      <p className={`mt-2 text-sm ${
        message.includes("✅") ? "text-green-600" : "text-red-500"
      }`}>
        {message}
      </p>

    </div>
  );
};

export default ApplyCoupon;