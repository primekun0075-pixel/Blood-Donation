const { body, validationResult } = require('express-validator');
const { db, query, transaction } = require('../models/db');

// Get hospital dashboard data
const getDashboard = async (req, res) => {
  try {
    const userId = req.user.user_id;

    // Get hospital information
    const hospitals = await query(`
      SELECT h.*, u.name, u.email, u.phone, u.city
      FROM hospitals h
      JOIN users u ON h.user_id = u.user_id
      WHERE h.user_id = ?
    `, [userId]);

    if (hospitals.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Hospital profile not found'
      });
    }

    const hospital = hospitals[0];

    // Get recent blood requests
    const requests = await query(`
      SELECT br.*, bi.units_available
      FROM blood_requests br
      LEFT JOIN blood_inventory bi ON br.blood_group = bi.blood_group
      WHERE br.hospital_id = ?
      ORDER BY br.request_date DESC
      LIMIT 10
    `, [hospital.hospital_id]);

    // Get request statistics
    const stats = await query(`
      SELECT 
        COUNT(*) as total_requests,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_requests,
        COUNT(CASE WHEN status = 'approved' THEN 1 END) as approved_requests,
        COUNT(CASE WHEN status = 'fulfilled' THEN 1 END) as fulfilled_requests,
        SUM(CASE WHEN status = 'fulfilled' THEN units_approved ELSE 0 END) as total_units_received
      FROM blood_requests
      WHERE hospital_id = ?
    `, [hospital.hospital_id]);

    // Get blood inventory
    const inventory = await query(`
      SELECT blood_group, units_available, units_reserved
      FROM blood_inventory
      ORDER BY blood_group
    `);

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
        hospital,
        requests,
        stats: stats[0],
        inventory,
        notifications
      }
    });
  } catch (error) {
    console.error('Hospital dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get dashboard data'
    });
  }
};

// Get blood inventory
const getInventory = async (req, res) => {
  try {
    const { blood_group } = req.query;

    let whereClause = '';
    let queryParams = [];

    if (blood_group) {
      whereClause = 'WHERE blood_group = ?';
      queryParams.push(blood_group);
    }

    const inventory = await query(`
      SELECT blood_group, units_available, units_reserved,
             (units_available - units_reserved) as available_units
      FROM blood_inventory
      ${whereClause}
      ORDER BY blood_group
    `, queryParams);

    res.json({
      success: true,
      data: inventory
    });
  } catch (error) {
    console.error('Get inventory error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get blood inventory'
    });
  }
};

// Create blood request
const createRequest = async (req, res) => {
  try {
    const { blood_group, units_requested, urgency_level, patient_info } = req.body;
    const userId = req.user.user_id;

    // Get hospital information
    const hospitals = await query('SELECT hospital_id FROM hospitals WHERE user_id = ?', [userId]);
    if (hospitals.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Hospital profile not found'
      });
    }

    const hospital = hospitals[0];

    // Check if blood group is available in inventory
    const inventory = await query(
      'SELECT units_available, units_reserved FROM blood_inventory WHERE blood_group = ?',
      [blood_group]
    );

    if (inventory.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Blood group not found in inventory'
      });
    }

    const availableUnits = inventory[0].units_available - inventory[0].units_reserved;

    if (availableUnits < units_requested) {
      return res.status(400).json({
        success: false,
        message: `Insufficient blood units available. Only ${availableUnits} units available.`
      });
    }

    // Create blood request
    const result = await new Promise((resolve, reject) => {
      db.run(`
        INSERT INTO blood_requests
        (hospital_id, blood_group, units_requested, urgency_level, patient_info, status)
        VALUES (?, ?, ?, ?, ?, 'pending')
      `, [hospital.hospital_id, blood_group, units_requested, urgency_level, patient_info], function(err) {
        if (err) reject(err);
        else resolve({ lastID: this.lastID });
      });
    });

    // Create notification for admin
    const adminUsers = await query('SELECT user_id FROM users WHERE role = "admin"');
    for (const admin of adminUsers) {
      await query(`
        INSERT INTO notifications (user_id, title, message, type)
        VALUES (?, ?, ?, ?)
      `, [admin.user_id, 'New Blood Request',
          `New blood request: ${units_requested} units of ${blood_group} blood needed`, 'warning']);
    }

    res.status(201).json({
      success: true,
      message: 'Blood request created successfully',
      data: {
        request_id: result.lastID
      }
    });
  } catch (error) {
    console.error('Create request error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create blood request'
    });
  }
};

// Get request history
const getRequestHistory = async (req, res) => {
  try {
    const userId = req.user.user_id;
    const { page = 1, limit = 10, status } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = 'WHERE h.user_id = ?';
    let queryParams = [userId];

    if (status) {
      whereClause += ' AND br.status = ?';
      queryParams.push(status);
    }

    const requests = await query(`
      SELECT br.*, bi.units_available
      FROM blood_requests br
      JOIN hospitals h ON br.hospital_id = h.hospital_id
      LEFT JOIN blood_inventory bi ON br.blood_group = bi.blood_group
      ${whereClause}
      ORDER BY br.request_date DESC
      LIMIT ? OFFSET ?
    `, [...queryParams, parseInt(limit), offset]);

    const total = await query(`
      SELECT COUNT(*) as total
      FROM blood_requests br
      JOIN hospitals h ON br.hospital_id = h.hospital_id
      ${whereClause}
    `, queryParams);

    res.json({
      success: true,
      data: {
        requests,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: total[0].total,
          pages: Math.ceil(total[0].total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Request history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get request history'
    });
  }
};

// Get request details
const getRequestDetails = async (req, res) => {
  try {
    const { request_id } = req.params;
    const userId = req.user.user_id;

    const requests = await query(`
      SELECT br.*, h.hospital_name, h.address, bi.units_available
      FROM blood_requests br
      JOIN hospitals h ON br.hospital_id = h.hospital_id
      JOIN users u ON h.user_id = u.user_id
      LEFT JOIN blood_inventory bi ON br.blood_group = bi.blood_group
      WHERE br.request_id = ? AND u.user_id = ?
    `, [request_id, userId]);

    if (requests.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }

    res.json({
      success: true,
      data: requests[0]
    });
  } catch (error) {
    console.error('Get request details error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get request details'
    });
  }
};

// Cancel blood request
const cancelRequest = async (req, res) => {
  try {
    const { request_id } = req.params;
    const userId = req.user.user_id;

    // Check if request belongs to hospital and is pending
    const requests = await query(`
      SELECT br.request_id
      FROM blood_requests br
      JOIN hospitals h ON br.hospital_id = h.hospital_id
      JOIN users u ON h.user_id = u.user_id
      WHERE br.request_id = ? AND u.user_id = ? AND br.status = 'pending'
    `, [request_id, userId]);

    if (requests.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Request not found or cannot be cancelled'
      });
    }

    // Update request status
    await query(
      'UPDATE blood_requests SET status = "cancelled" WHERE request_id = ?',
      [request_id]
    );

    // Create notification for admin
    const adminUsers = await query('SELECT user_id FROM users WHERE role = "admin"');
    for (const admin of adminUsers) {
      await query(`
        INSERT INTO notifications (user_id, title, message, type)
        VALUES (?, ?, ?, ?)
      `, [admin.user_id, 'Blood Request Cancelled',
          `Blood request #${request_id} has been cancelled`, 'info']);
    }

    res.json({
      success: true,
      message: 'Request cancelled successfully'
    });
  } catch (error) {
    console.error('Cancel request error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cancel request'
    });
  }
};

module.exports = {
  getDashboard,
  getInventory,
  createRequest,
  getRequestHistory,
  getRequestDetails,
  cancelRequest
};
