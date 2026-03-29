const express = require('express');
const router = express.Router();
const {
  getDashboard,
  getInviteCode,
  getDonors,
  getHospitals,
  getCamps,
  getRequests,
  updateInventory,
  approveRequest,
  rejectRequest,
  createCamp
} = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/roleMiddleware');

// All admin routes require authentication and admin role
router.use(authMiddleware);
router.use(adminOnly);

// Dashboard
router.get('/dashboard', getDashboard);
router.get('/invite-code', getInviteCode);

// Donors management
router.get('/donors', getDonors);

// Hospitals management
router.get('/hospitals', getHospitals);

// Camps management
router.get('/camps', getCamps);
router.post('/camps', createCamp);

// Blood requests management
router.get('/requests', getRequests);
router.put('/requests/:request_id/approve', approveRequest);
router.put('/requests/:request_id/reject', rejectRequest);

// Inventory management
router.put('/inventory', updateInventory);

module.exports = router;
