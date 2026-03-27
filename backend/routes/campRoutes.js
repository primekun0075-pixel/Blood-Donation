const express = require('express');
const router = express.Router();
const {
  getAllCamps,
  getCampDetails,
  updateCampStatus,
  getCampStats,
  getCampInventory
} = require('../controllers/campController');
const authMiddleware = require('../middleware/authMiddleware');

// Public routes (for viewing camps)
router.get('/', getAllCamps);
router.get('/stats', getCampStats);
router.get('/inventory', getCampInventory);

// Protected routes
router.get('/:camp_id', authMiddleware, getCampDetails);
router.put('/:camp_id/status', authMiddleware, updateCampStatus);

module.exports = router;
