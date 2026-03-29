const express = require('express');
const router = express.Router();
const {
  createOrder, getOrders, getOrder, cancelOrder,
  updateOrderStatus, getAllOrders, getDeliveryOrders,
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.post('/', createOrder);
router.get('/', getOrders);

// Admin routes
router.get('/admin/all', authorize('admin'), getAllOrders);

// Delivery partner routes
router.get('/delivery/my-orders', authorize('delivery'), getDeliveryOrders);

router.get('/:id', getOrder);
router.put('/:id/cancel', cancelOrder);
router.put('/:id/status', authorize('admin', 'delivery'), updateOrderStatus);

module.exports = router;
