const express = require('express');
const router = express.Router();
const {
  getWarehouses, checkAvailability, checkNearby,
  createWarehouse, updateWarehouse, updateInventory, deleteWarehouse,
} = require('../controllers/warehouseController');
const { protect, authorize } = require('../middleware/auth');

router.get('/check-availability/:pincode', checkAvailability);
router.get('/check-nearby', checkNearby);

router.use(protect, authorize('admin'));

router.get('/', getWarehouses);
router.post('/', createWarehouse);
router.put('/:id', updateWarehouse);
router.put('/:id/inventory', updateInventory);
router.delete('/:id', deleteWarehouse);

module.exports = router;
