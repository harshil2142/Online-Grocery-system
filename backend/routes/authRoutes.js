const express = require('express');
const router = express.Router();

const {
  register,
  login,
  sendOTPHandler,
  verifyOTP,
  getProfile,
  updateProfile,
  addAddress,
  updateAddress,
  deleteAddress,
  forgotPassword,
  resetPassword      // ✅ add this
} = require('../controllers/authController');

const { protect } = require('../middleware/auth');
const { validate, registerRules, loginRules, addressRules } = require('../middleware/validate');

router.post('/register', registerRules, validate, register);
router.post('/login', loginRules, validate, login);

router.post('/send-otp', sendOTPHandler);
router.post('/verify-otp', verifyOTP);

/* Forgot password */
router.post('/forgot-password', forgotPassword);

/* Reset password */
router.post('/reset-password/:id', resetPassword);

router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);

router.post('/address', protect, addressRules, validate, addAddress);
router.put('/address/:addressId', protect, updateAddress);
router.delete('/address/:addressId', protect, deleteAddress);

module.exports = router;