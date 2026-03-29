const Warehouse = require('../models/Warehouse');

// @desc    Get all warehouses
// @route   GET /api/warehouses
const getWarehouses = async (req, res, next) => {
  try {
    const warehouses = await Warehouse.find({ isActive: true })
      .populate('manager', 'name email')
      .lean();
    res.json({ success: true, data: warehouses });
  } catch (error) {
    next(error);
  }
};

// @desc    Check delivery availability by pincode
// @route   GET /api/warehouses/check-availability/:pincode
const checkAvailability = async (req, res, next) => {
  try {
    const { pincode } = req.params;
    const warehouse = await Warehouse.findOne({
      isActive: true,
      serviceablePincodes: pincode,
    });

    if (warehouse) {
      res.json({
        success: true,
        available: true,
        message: 'Delivery available in your area',
        warehouse: { name: warehouse.name, city: warehouse.address.city },
      }); 
    } else {
      res.json({
        success: true,
        available: false,
        message: 'Sorry, delivery is not available in your area yet',
      });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Check availability by coordinates
// @route   GET /api/warehouses/check-nearby
const checkNearby = async (req, res, next) => {
  try {
    const { lat, lng, maxDistance = 15 } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({ success: false, message: 'Coordinates required' });
    }

    const warehouses = await Warehouse.find({
      isActive: true,
      location: {
        $near: {
          $geometry: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
          $maxDistance: Number(maxDistance) * 1000, // km to meters
        },
      },
    });

    res.json({
      success: true,
      available: warehouses.length > 0,
      data: warehouses.map((w) => ({ name: w.name, city: w.address.city })),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create warehouse (admin)
// @route   POST /api/warehouses
const createWarehouse = async (req, res, next) => {
  try {
    const warehouse = await Warehouse.create(req.body);
    res.status(201).json({ success: true, data: warehouse });
  } catch (error) {
    next(error);
  }
};

// @desc    Update warehouse (admin)
// @route   PUT /api/warehouses/:id
const updateWarehouse = async (req, res, next) => {
  try {
    const warehouse = await Warehouse.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!warehouse) {
      return res.status(404).json({ success: false, message: 'Warehouse not found' });
    }
    res.json({ success: true, data: warehouse });
  } catch (error) {
    next(error);
  }
};

// @desc    Update warehouse inventory (admin)
// @route   PUT /api/warehouses/:id/inventory
const updateInventory = async (req, res, next) => {
  try {
    const { productId, stock, lowStockThreshold } = req.body;
    const warehouse = await Warehouse.findById(req.params.id);

    if (!warehouse) {
      return res.status(404).json({ success: false, message: 'Warehouse not found' });
    }

    const inventoryItem = warehouse.inventory.find(
      (item) => item.product.toString() === productId
    );

    if (inventoryItem) {
      if (stock !== undefined) inventoryItem.stock = stock;
      if (lowStockThreshold !== undefined) inventoryItem.lowStockThreshold = lowStockThreshold;
    } else {
      warehouse.inventory.push({ product: productId, stock, lowStockThreshold });
    }

    await warehouse.save();
    res.json({ success: true, data: warehouse });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete warehouse (admin)
// @route   DELETE /api/warehouses/:id
const deleteWarehouse = async (req, res, next) => {
  try {
    const warehouse = await Warehouse.findByIdAndDelete(req.params.id);
    if (!warehouse) {
      return res.status(404).json({ success: false, message: 'Warehouse not found' });
    }
    res.json({ success: true, message: 'Warehouse deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getWarehouses,
  checkAvailability,
  checkNearby,
  createWarehouse,
  updateWarehouse,
  updateInventory,
  deleteWarehouse,
};
