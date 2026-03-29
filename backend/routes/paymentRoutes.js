const express = require('express');
const router = express.Router();
const { createCheckoutSession, verifyPayment, processRefund } = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.post('/create-checkout-session', createCheckoutSession);
router.post('/verify', verifyPayment);
router.post('/refund', authorize('admin'), processRefund);

module.exports = router;
