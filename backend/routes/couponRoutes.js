const express = require('express');
const router = express.Router();

const {
  validateCoupon,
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
} = require('../controllers/couponController');

const { protect, authorize } = require('../middleware/auth');


// ================= USER ROUTES =================
router.get('/active', protect, getActiveCoupons);
router.post('/validate', protect, validateCoupon);
router.post('/auto-apply', protect, autoApplyBestCoupon);
router.post('/apply-final', protect, applyCouponFinal);
router.get('/available', protect, getAvailableCoupons);


// ================= ADMIN ROUTES =================

// ✅ KEEP THIS BEFORE :id
router.get('/analytics', protect, authorize('admin'), getCouponAnalytics);

router.post('/generate-bulk', protect, authorize('admin'), generateBulkCoupons);
router.get('/', protect, authorize('admin'), getCoupons);
router.post('/', protect, authorize('admin'), createCoupon);
router.put('/:id', protect, authorize('admin'), updateCoupon);
router.delete('/:id', protect, authorize('admin'), deleteCoupon);

// ✅ ALWAYS LAST
router.get('/:id', protect, authorize('admin'), getCouponById);


module.exports = router;