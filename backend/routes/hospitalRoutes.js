const express = require('express');
const router = express.Router();
const {
  getDashboard,
  getInventory,
  createRequest,
  getRequestHistory,
  getRequestDetails,
  cancelRequest
} = require('../controllers/hospitalController');
const authMiddleware = require('../middleware/authMiddleware');
const { hospitalOnly } = require('../middleware/roleMiddleware');

// All hospital routes require authentication and hospital role
router.use(authMiddleware);
router.use(hospitalOnly);

// Dashboard
router.get('/dashboard', getDashboard);

// Blood inventory
router.get('/inventory', getInventory);

// Blood requests
router.post('/requests', createRequest);
router.get('/requests', getRequestHistory);
router.get('/requests/:request_id', getRequestDetails);
router.put('/requests/:request_id/cancel', cancelRequest);

module.exports = router;
