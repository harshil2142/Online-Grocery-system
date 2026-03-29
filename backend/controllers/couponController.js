
const Coupon = require('../models/Coupon');
const mongoose = require('mongoose');

// 🔥 GENERATE CODE
const generateCouponCode = () => {
  const prefix = ["SAVE", "DISC", "OFFER", "DEAL", "FRESH", "VEG", "GREEN"];
  const randomPrefix = prefix[Math.floor(Math.random() * prefix.length)];
  const randomNumber = Math.floor(1000 + Math.random() * 9000);
  return `${randomPrefix}${randomNumber}`;
};


// ✅ VALIDATE (NO DB UPDATE HERE)
const validateCoupon = async (req, res) => {
  try {
    const { code, orderAmount } = req.body;

    console.log("Coupon Code:", code);
    console.log("Order Amount:", orderAmount);

    const coupon = await Coupon.findOne({
      code: code.toUpperCase()
    });

    console.log("Coupon Found:", coupon);

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Invalid coupon"
      });
    }

    const validation = coupon.isValid(req.user._id, orderAmount);

    console.log("Validation:", validation);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message
      });
    }

    const discount = coupon.calculateDiscount(orderAmount);

    res.json({
      success: true,
      data: {
        code: coupon.code,
        discount
      }
    });

  } catch (err) {
    console.error("Coupon error:", err);
    res.status(500).json({ message: err.message });
  }
};
// get coupons
const getCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      data: coupons
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ================= GET COUPON BY ID =================
const getCouponById = async (req, res) => {
  try {
    const coupon = await Coupon.findById(req.params.id);

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found"
      });
    }

    res.json({
      success: true,
      data: coupon
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid coupon ID"
    });
  }
};


// ================= CREATE COUPON =================
const createCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.create({
      ...req.body,
      code: req.body.code.toUpperCase()
    });

    res.status(201).json({
      success: true,
      data: coupon
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// ================= UPDATE COUPON =================
const updateCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findById(req.params.id);

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found"
      });
    }

    Object.assign(coupon, req.body);

    if (req.body.code) {
      coupon.code = req.body.code.toUpperCase();
    }

    const updated = await coupon.save();

    res.json({
      success: true,
      data: updated
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


// ================= DELETE COUPON =================
const deleteCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findById(req.params.id);

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found"
      });
    }

    await coupon.deleteOne();

    res.json({
      success: true,
      message: "Coupon deleted successfully"
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid coupon ID"
    });
  }
};


// ================= GENERATE BULK COUPONS =================
const generateBulkCoupons = async (req, res) => {
  try {
    let {
      count,
      discountType,
      discountValue,
      minOrderAmount,
      validUntil
    } = req.body;

    // ✅ VALIDATION (IMPORTANT)
    if (!count || count < 1) {
      return res.status(400).json({
        success: false,
        message: "Count must be greater than 0"
      });
    }

    if (!discountType) {
      return res.status(400).json({
        success: false,
        message: "Discount type is required"
      });
    }

    if (!discountValue || discountValue <= 0) {
      return res.status(400).json({
        success: false,
        message: "Discount value must be greater than 0"
      });
    }

    const coupons = [];

    for (let i = 0; i < count; i++) {
      const code = `SAVE${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

      coupons.push({
        code,
        discountType,
        discountValue,
        minOrderAmount: minOrderAmount || 0,
        validFrom: new Date(), // ✅ REQUIRED FIELD FIXED
        validUntil: validUntil ? new Date(validUntil) : null,
        isActive: true,
        usedCount: 0
      });
    }

    const created = await Coupon.insertMany(coupons);

    res.json({
      success: true,
      data: created
    });

  } catch (error) {
    console.error("Bulk Coupon Error:", error);

    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// 🔥 AUTO APPLY BEST COUPON
const autoApplyBestCoupon = async (req, res) => {
  try {
    const { orderAmount } = req.body;
    const now = new Date();

    const coupons = await Coupon.find({
      isActive: true,
      validFrom: { $lte: now },
      validUntil: { $gte: now }
    });

    let bestCoupon = null;
    let maxDiscount = 0;

    for (const coupon of coupons) {

      if (orderAmount < coupon.minOrderAmount) continue;

      const discount =
        coupon.discountType === "percentage"
          ? (orderAmount * coupon.discountValue) / 100
          : coupon.discountValue;

      if (discount > maxDiscount) {
        maxDiscount = discount;
        bestCoupon = coupon;
      }
    }

    if (!bestCoupon) {
      return res.status(404).json({
        success: false,
        message: "No best coupon available"
      });
    }

    res.json({
      success: true,
      data: {
        code: bestCoupon.code,
        discount: maxDiscount
      }
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ✅ FINAL APPLY (UPDATE USAGE HERE ONLY)
const applyCouponFinal = async (req, res) => {
  try {
    const { code, orderAmount } = req.body;

    const coupon = await Coupon.findOne({ code });

    if (!coupon) {
      return res.status(404).json({
        message: "Coupon not found"
      });
    }

    // ❌ ONE COUPON PER USER
    const alreadyUsed = coupon.usedBy.find(
      (u) => u.user.toString() === req.user._id.toString()
    );

    if (alreadyUsed) {
      return res.status(400).json({
        message: "You already used this coupon"
      });
    }

    const discount = coupon.calculateDiscount(orderAmount);

    // ✅ UPDATE USAGE
    coupon.usedCount += 1;
    coupon.usedBy.push({
      user: req.user._id,
      count: 1
    });

    await coupon.save();

    res.json({
      success: true,
      discount
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ✅ ACTIVE COUPONS (FOR USER VIEW)
const getActiveCoupons = async (req, res) => {
  try {
    const now = new Date();

    const coupons = await Coupon.find({
      isActive: true,
      validFrom: { $lte: now },
      validUntil: { $gte: now }
    }).select("code discountType discountValue minOrderAmount");

    res.json({ success: true, data: coupons });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
const getCouponAnalytics = async (req, res) => {
  try {
    const totalCoupons = await Coupon.countDocuments();

    const expiredCoupons = await Coupon.countDocuments({
      validUntil: { $lt: new Date() }
    });

    const mostUsed = await Coupon.find()
      .sort({ usedCount: -1 })
      .limit(5);

    const totalUsage = await Coupon.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: "$usedCount" }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        totalCoupons,
        expiredCoupons,
        totalUsage: totalUsage[0]?.total || 0,
        mostUsed
      }
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
// ✅ GET AVAILABLE COUPONS FOR USERS
const getAvailableCoupons = async (req, res) => {
  try {
    const now = new Date();

    const coupons = await Coupon.find({
      isActive: true,
      validFrom: { $lte: now }, // already started
      $or: [
        { validUntil: { $gte: now } }, // not expired
        { validUntil: null } // no expiry
      ]
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      data: coupons
    });

  } catch (error) {
    console.error("Fetch Coupons Error:", error);

    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  validateCoupon,
  generateCouponCode,
  getCoupons,
  getActiveCoupons,
  getCouponById,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  generateBulkCoupons,
  getCouponAnalytics,
  autoApplyBestCoupon,
  applyCouponFinal,
    getAvailableCoupons
};