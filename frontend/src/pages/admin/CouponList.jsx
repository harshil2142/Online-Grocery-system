import { useEffect, useState } from "react";
import { couponAPI } from "../../api/axios";

const AdminCoupons = () => {

  const [coupons,setCoupons] = useState([]);

  useEffect(()=>{
    fetchCoupons();
  },[]);

  const fetchCoupons = async () => {
    const res = await couponAPI.getCoupons();
    setCoupons(res.data.data);
  };

  const deleteCoupon = async(id)=>{
    await couponAPI.deleteCoupon(id);
    fetchCoupons();
  };

  return (

    <div className="max-w-5xl mx-auto py-10">

      <h2 className="text-2xl font-bold mb-5">
        Coupon Management
      </h2>

      {coupons.map((c)=>(
        <div key={c._id} className="border p-3 mb-2 rounded">

          <h3 className="font-bold">{c.code}</h3>

          <p>{c.description}</p>

          <button
            onClick={()=>deleteCoupon(c._id)}
            className="text-red-600"
          >
            Delete
          </button>

        </div>
      ))}

    </div>

  );

};

export default AdminCoupons;