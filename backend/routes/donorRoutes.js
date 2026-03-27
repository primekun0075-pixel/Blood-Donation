const express = require('express');
const router = express.Router();
const {
  getDashboard,
  getCamps,
  registerForCamp,
  getDonationHistory,
  updateProfile
} = require('../controllers/donorController');
const authMiddleware = require('../middleware/authMiddleware');
const { donorOnly } = require('../middleware/roleMiddleware');

// All donor routes require authentication and donor role
router.use(authMiddleware);
router.use(donorOnly);

// Dashboard
router.get('/dashboard', getDashboard);

// Camps
router.get('/camps', getCamps);
router.post('/camps/register', registerForCamp);

// Donation history
router.get('/donations', getDonationHistory);

// Profile
router.put('/profile', updateProfile);

module.exports = router;
