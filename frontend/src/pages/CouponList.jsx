import { useEffect, useState } from "react";
import { couponAPI } from "../api/axios";

const CouponList = ({ applyCode }) => {

  const [coupons, setCoupons] = useState([]);

  useEffect(()=>{
    fetchCoupons();
  },[]);

  const fetchCoupons = async () => {
    const res = await couponAPI.getActiveCoupons();
    setCoupons(res.data.data);
  };

  return (
    <div className="mt-5">

      <h3 className="font-semibold mb-3">Available Coupons</h3>

      {coupons.map((c)=>(
        <div key={c.code} className="border p-3 mb-2 rounded">

          <h4 className="font-bold text-green-600">{c.code}</h4>

          <p className="text-sm">{c.description}</p>

          <p className="text-xs text-gray-500">
            Min Order: ₹{c.minOrderAmount}
          </p>

          <button
            onClick={()=>applyCode(c.code)}
            className="text-blue-600 text-sm mt-1"
          >
            Apply
          </button>

        </div>
      ))}

    </div>
  );
};

export default CouponList;