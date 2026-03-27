const { body, validationResult } = require('express-validator');
const { query, transaction } = require('../models/db');

// Get donor dashboard data
const getDashboard = async (req, res) => {
  try {
    const userId = req.user.user_id;

    // Get donor information
    const donors = await query(`
      SELECT d.*, u.name, u.email, u.phone, u.city
      FROM donors d
      JOIN users u ON d.user_id = u.user_id
      WHERE d.user_id = ?
    `, [userId]);

    if (donors.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Donor profile not found'
      });
    }

    const donor = donors[0];

    // Calculate next eligible donation date
    let nextEligibleDate = null;
    if (donor.last_donation_date) {
      const lastDate = new Date(donor.last_donation_date);
      const eligibleDate = new Date(lastDate.getTime() + (90 * 24 * 60 * 60 * 1000));
      nextEligibleDate = eligibleDate.toISOString().split('T')[0];
    }

    // Get donation history
    const donations = await query(`
      SELECT dn.*, bc.title, bc.location
      FROM donations dn
      LEFT JOIN blood_camps bc ON dn.camp_id = bc.camp_id
      WHERE dn.donor_id = ?
      ORDER BY dn.donation_date DESC
      LIMIT 10
    `, [donor.donor_id]);

    // Get upcoming camps
    const camps = await query(`
      SELECT bc.*, 
             CASE WHEN cr.donor_id IS NOT NULL THEN true ELSE false END as registered
      FROM blood_camps bc
      LEFT JOIN camp_registrations cr ON bc.camp_id = cr.camp_id AND cr.donor_id = ?
      WHERE bc.camp_date >= CURDATE() AND bc.status = 'upcoming'
      ORDER BY bc.camp_date ASC
      LIMIT 10
    `, [donor.donor_id]);

    // Get notifications
    const notifications = await query(`
      SELECT notification_id, title, message, type, is_read, created_at
      FROM notifications
      WHERE user_id = ? AND is_read = false
      ORDER BY created_at DESC
      LIMIT 5
    `, [userId]);

    res.json({
      success: true,
      data: {
        donor,
        nextEligibleDate,
        donations,
        camps,
        notifications
      }
    });
  } catch (error) {
    console.error('Donor dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get dashboard data'
    });
  }
};

// Get available blood camps
const getCamps = async (req, res) => {
  try {
    const { city, blood_group } = req.query;
    const userId = req.user.user_id;

    // Get donor's blood group
    const donors = await query('SELECT donor_id, blood_group FROM donors WHERE user_id = ?', [userId]);
    if (donors.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Donor profile not found'
      });
    }

    const donor = donors[0];

    let whereConditions = ['bc.camp_date >= CURDATE()', 'bc.status = "upcoming"'];
    let queryParams = [];

    if (city) {
      whereConditions.push('bc.city = ?');
      queryParams.push(city);
    }

    const camps = await query(`
      SELECT bc.*, 
             CASE WHEN cr.donor_id IS NOT NULL THEN true ELSE false END as registered,
             (bc.capacity - COUNT(cr.donor_id)) as available_slots
      FROM blood_camps bc
      LEFT JOIN camp_registrations cr ON bc.camp_id = cr.camp_id AND cr.status IN ('registered', 'confirmed')
      WHERE ${whereConditions.join(' AND ')}
      GROUP BY bc.camp_id
      ORDER BY bc.camp_date ASC
    `, queryParams);

    res.json({
      success: true,
      data: camps
    });
  } catch (error) {
    console.error('Get camps error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get camps'
    });
  }
};

// Register for a blood camp
const registerForCamp = async (req, res) => {
  try {
    const { camp_id } = req.body;
    const userId = req.user.user_id;

    // Get donor information
    const donors = await query(`
      SELECT d.donor_id, d.blood_group, d.age, d.weight, d.last_donation_date
      FROM donors d
      WHERE d.user_id = ?
    `, [userId]);

    if (donors.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Donor profile not found'
      });
    }

    const donor = donors[0];

    // Check eligibility
    if (donor.age < 18 || donor.age > 60) {
      return res.status(400).json({
        success: false,
        message: 'Age must be between 18 and 60 to donate blood'
      });
    }

    if (donor.weight < 50) {
      return res.status(400).json({
        success: false,
        message: 'Minimum weight of 50kg required to donate blood'
      });
    }

    // Check 90-day rule
    if (donor.last_donation_date) {
      const lastDate = new Date(donor.last_donation_date);
      const today = new Date();
      const daysSinceLastDonation = Math.floor((today - lastDate) / (1000 * 60 * 60 * 24));
      
      if (daysSinceLastDonation < 90) {
        return res.status(400).json({
          success: false,
          message: 'Must wait 90 days between donations'
        });
      }
    }

    // Check if camp exists and is available
    const camps = await query(`
      SELECT bc.*, 
             (bc.capacity - COUNT(cr.donor_id)) as available_slots
      FROM blood_camps bc
      LEFT JOIN camp_registrations cr ON bc.camp_id = cr.camp_id AND cr.status IN ('registered', 'confirmed')
      WHERE bc.camp_id = ? AND bc.status = 'upcoming'
      GROUP BY bc.camp_id
    `, [camp_id]);

    if (camps.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Camp not found or not available'
      });
    }

    const camp = camps[0];

    if (camp.available_slots <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Camp is fully booked'
      });
    }

    // Check if already registered
    const existingRegistrations = await query(
      'SELECT registration_id FROM camp_registrations WHERE donor_id = ? AND camp_id = ?',
      [donor.donor_id, camp_id]
    );

    if (existingRegistrations.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Already registered for this camp'
      });
    }

    // Register for camp
    await query(
      'INSERT INTO camp_registrations (donor_id, camp_id, status) VALUES (?, ?, "registered")',
      [donor.donor_id, camp_id]
    );

    // Create notification
    await query(
      'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, "success")',
      [userId, 'Camp Registration Successful', `You have successfully registered for ${camp.title}`, 'success']
    );

    res.json({
      success: true,
      message: 'Successfully registered for camp'
    });
  } catch (error) {
    console.error('Camp registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to register for camp'
    });
  }
};

// Get donation history
const getDonationHistory = async (req, res) => {
  try {
    const userId = req.user.user_id;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const donations = await query(`
      SELECT dn.*, bc.title, bc.location, bc.city
      FROM donations dn
      LEFT JOIN blood_camps bc ON dn.camp_id = bc.camp_id
      JOIN donors d ON dn.donor_id = d.donor_id
      WHERE d.user_id = ?
      ORDER BY dn.donation_date DESC
      LIMIT ? OFFSET ?
    `, [userId, parseInt(limit), offset]);

    const total = await query(`
      SELECT COUNT(*) as total
      FROM donations dn
      JOIN donors d ON dn.donor_id = d.donor_id
      WHERE d.user_id = ?
    `, [userId]);

    res.json({
      success: true,
      data: {
        donations,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: total[0].total,
          pages: Math.ceil(total[0].total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Donation history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get donation history'
    });
  }
};

// Update donor profile
const updateProfile = async (req, res) => {
  try {
    const userId = req.user.user_id;
    const { phone, city } = req.body;

    await query(
      'UPDATE users SET phone = ?, city = ? WHERE user_id = ?',
      [phone, city, userId]
    );

    res.json({
      success: true,
      message: 'Profile updated successfully'
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile'
    });
  }
};

module.exports = {
  getDashboard,
  getCamps,
  registerForCamp,
  getDonationHistory,
  updateProfile
};
