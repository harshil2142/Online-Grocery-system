const Stripe = require('stripe');
const Order = require('../models/Order');

// Stripe test secret key - get yours from https://dashboard.stripe.com/test/apikeys
const stripe = new Stripe('STRIPE_TEST_SECRET_KEY');

// Publishable key sent to frontend
const STRIPE_PUBLISHABLE_KEY = 'STRIPE_TEST_PUBLISHABLE_KEY';

// @desc    Create Stripe Checkout Session
// @route   POST /api/payment/create-checkout-session
const createCheckoutSession = async (req, res, next) => {
  try {
    const { orderId } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Build line items from order
    const lineItems = order.items.map((item) => ({
      price_data: {
        currency: 'inr',
        product_data: {
          name: item.name,
          images: item.image ? [item.image] : [],
        },
        unit_amount: Math.round(item.price * 100), // Stripe expects paise
      },
      quantity: item.quantity,
    }));

    // Add delivery charge as a line item if applicable
    if (order.deliveryCharge > 0) {
      lineItems.push({
        price_data: {
          currency: 'inr',
          product_data: { name: 'Delivery Charge' },
          unit_amount: Math.round(order.deliveryCharge * 100),
        },
        quantity: 1,
      });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      line_items: lineItems,
      customer_email: req.user.email,
      metadata: {
        orderId: orderId,
        userId: req.user._id.toString(),
      },
      success_url: `http://localhost:5173/orders/${orderId}?payment=success`,
      cancel_url: `http://localhost:5173/orders/${orderId}?payment=cancelled`,
    });

    // Save session ID to order
    order.stripeSessionId = session.id;
    await order.save();

    res.json({
      success: true,
      data: {
        sessionId: session.id,
        url: session.url,
        publishableKey: STRIPE_PUBLISHABLE_KEY,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify payment after Stripe redirect
// @route   POST /api/payment/verify
const verifyPayment = async (req, res, next) => {
  try {
    const { orderId } = req.body;

    const order = await Order.findById(orderId);
    if (!order || !order.stripeSessionId) {
      return res.status(404).json({ success: false, message: 'Order or session not found' });
    }

    const session = await stripe.checkout.sessions.retrieve(order.stripeSessionId);

    if (session.payment_status === 'paid') {
      order.paymentStatus = 'paid';
      order.stripePaymentIntentId = session.payment_intent;
      await order.save();
      res.json({ success: true, message: 'Payment verified', data: order });
    } else {
      order.paymentStatus = 'failed';
      await order.save();
      res.status(400).json({ success: false, message: 'Payment not completed' });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Process refund
// @route   POST /api/payment/refund
const processRefund = async (req, res, next) => {
  try {
    const { orderId } = req.body;
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (!order.stripePaymentIntentId) {
      return res.status(400).json({ success: false, message: 'No payment found for this order' });
    }

    const refund = await stripe.refunds.create({
      payment_intent: order.stripePaymentIntentId,
      amount: Math.round(order.totalAmount * 100),
    });

    order.paymentStatus = 'refunded';
    await order.save();

    res.json({ success: true, message: 'Refund initiated', data: refund });
  } catch (error) {
    next(error);
  }
};

module.exports = { createCheckoutSession, verifyPayment, processRefund };
