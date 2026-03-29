// Generate a 6-digit OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// In production, integrate with an SMS service like Twilio or MSG91
// For now, we log the OTP to console (development mode)
const sendOTP = async (phone, otp) => {
  console.log(`[OTP Service] Sending OTP ${otp} to phone ${phone}`);
  // TODO: Integrate with SMS provider
  // Example with MSG91:
  // await axios.get(`https://api.msg91.com/api/v5/otp?template_id=xxx&mobile=91${phone}&otp=${otp}`);
  return true;
};

// Verify OTP (check expiry - 10 minutes)
const verifyOTPExpiry = (otpExpiry) => {
  return new Date() < new Date(otpExpiry);
};

module.exports = { generateOTP, sendOTP, verifyOTPExpiry };
