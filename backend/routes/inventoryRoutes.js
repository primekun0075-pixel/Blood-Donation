const express = require('express');
const router = express.Router();
const {
  getInventory,
  updateInventory,
  recordDonation,
  fulfillRequest,
  getInventoryHistory,
  getInventoryAlerts
} = require('../controllers/inventoryController');
const authMiddleware = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/roleMiddleware');

// Public routes (for viewing inventory)
router.get('/', getInventory);
router.get('/alerts', getInventoryAlerts);

// Protected routes
router.get('/history', authMiddleware, getInventoryHistory);

// Admin only routes
router.put('/', authMiddleware, adminOnly, updateInventory);
router.post('/donations', authMiddleware, adminOnly, recordDonation);
router.put('/requests/:request_id/fulfill', authMiddleware, adminOnly, fulfillRequest);

module.exports = router;
