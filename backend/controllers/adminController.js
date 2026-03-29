const { db, query, transaction } = require('../models/db');

// Get admin dashboard with analytics
const getDashboard = async (req, res) => {
  try {
    // Get overall statistics
    const stats = await query(`
      SELECT 
        (SELECT COUNT(*) FROM users WHERE role = 'donor') as total_donors,
        (SELECT COUNT(*) FROM users WHERE role = 'hospital') as total_hospitals,
        (SELECT COUNT(*) FROM blood_camps) as total_camps,
        (SELECT COUNT(*) FROM donations) as total_donations,
        (SELECT SUM(units_available) FROM blood_inventory) as total_blood_units,
        (SELECT COUNT(*) FROM blood_requests WHERE status = 'pending') as pending_requests
    `);

    // Get monthly donation statistics for the last 12 months
    const monthlyStats = await query(`
      SELECT 
        STRFTIME('%Y-%m', donation_date) as month,
        COUNT(*) as donations,
        SUM(units_collected) as units_collected
      FROM donations
      WHERE donation_date >= DATE('now', '-12 months')
      GROUP BY STRFTIME('%Y-%m', donation_date)
      ORDER BY month ASC
    `);

    // Get donations by blood group
    const bloodGroupStats = await query(`
      SELECT 
        blood_group,
        COUNT(*) as donations,
        SUM(units_collected) as total_units
      FROM donations
      GROUP BY blood_group
      ORDER BY blood_group
    `);

    // Get recent donations
    const recentDonations = await query(`
      SELECT 
        dn.donation_date,
        dn.blood_group,
        dn.units_collected,
        u.name as donor_name,
        bc.title as camp_title
      FROM donations dn
      JOIN donors d ON dn.donor_id = d.donor_id
      JOIN users u ON d.user_id = u.user_id
      LEFT JOIN blood_camps bc ON dn.camp_id = bc.camp_id
      ORDER BY dn.donation_date DESC
      LIMIT 10
    `);

    // Get pending blood requests
    const pendingRequests = await query(`
      SELECT 
        br.request_id,
        br.blood_group,
        br.units_requested,
        br.urgency_level,
        br.request_date,
        h.hospital_name
      FROM blood_requests br
      JOIN hospitals h ON br.hospital_id = h.hospital_id
      WHERE br.status = 'pending'
      ORDER BY br.urgency_level DESC, br.request_date ASC
      LIMIT 10
    `);

    // Get upcoming camps
    const upcomingCamps = await query(`
      SELECT 
        camp_id,
        title,
        location,
        city,
        camp_date,
        capacity,
        (SELECT COUNT(*) FROM camp_registrations cr WHERE cr.camp_id = bc.camp_id AND cr.status IN ('registered', 'confirmed')) as registered_count
      FROM blood_camps bc
      WHERE bc.camp_date >= DATE('now') AND bc.status = 'upcoming'
      ORDER BY bc.camp_date ASC
      LIMIT 10
    `);

    // Get blood inventory status
    const inventory = await query(`
      SELECT 
        blood_group,
        units_available,
        units_reserved,
        (units_available - units_reserved) as available_units,
        CASE 
          WHEN (units_available - units_reserved) < 10 THEN 'critical'
          WHEN (units_available - units_reserved) < 25 THEN 'low'
          ELSE 'normal'
        END as status
      FROM blood_inventory
      ORDER BY blood_group
    `);

    res.json({
      success: true,
      data: {
        stats: stats[0],
        monthlyStats,
        bloodGroupStats,
        recentDonations,
        pendingRequests,
        upcomingCamps,
        inventory
      }
    });
  } catch (error) {
    console.error('Admin dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get dashboard data'
    });
  }
};

// Get current admin invite code
const getInviteCode = async (req, res) => {
  try {
    const defaultCode = 'ADMIN-SECRET-2026';
    const inviteCode = process.env.ADMIN_INVITE_CODE || defaultCode;
    const isDefault = inviteCode === defaultCode;

    res.json({
      success: true,
      data: {
        invite_code: inviteCode,
        is_default: isDefault
      }
    });
  } catch (error) {
    console.error('Get invite code error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get invite code'
    });
  }
};

// Get all donors with pagination and filters
const getDonors = async (req, res) => {
  try {
    const { page = 1, limit = 10, blood_group, city, search } = req.query;
    const offset = (page - 1) * limit;

    let whereConditions = ['1=1'];
    let queryParams = [];

    if (blood_group) {
      whereConditions.push('d.blood_group = ?');
      queryParams.push(blood_group);
    }

    if (city) {
      whereConditions.push('u.city = ?');
      queryParams.push(city);
    }

    if (search) {
      whereConditions.push('(u.name LIKE ? OR u.email LIKE ?)');
      queryParams.push(`%${search}%`, `%${search}%`);
    }

    const donors = await query(`
      SELECT 
        d.donor_id,
        d.blood_group,
        d.age,
        d.weight,
        d.last_donation_date,
        d.total_donations,
        u.name,
        u.email,
        u.phone,
        u.city,
        u.created_at
      FROM donors d
      JOIN users u ON d.user_id = u.user_id
      WHERE ${whereConditions.join(' AND ')}
      ORDER BY u.created_at DESC
      LIMIT ? OFFSET ?
    `, [...queryParams, parseInt(limit), offset]);

    const total = await query(`
      SELECT COUNT(*) as total
      FROM donors d
      JOIN users u ON d.user_id = u.user_id
      WHERE ${whereConditions.join(' AND ')}
    `, queryParams);

    res.json({
      success: true,
      data: {
        donors,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: total[0].total,
          pages: Math.ceil(total[0].total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get donors error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get donors'
    });
  }
};

// Get all hospitals
const getHospitals = async (req, res) => {
  try {
    const { page = 1, limit = 10, city, search } = req.query;
    const offset = (page - 1) * limit;

    let whereConditions = ['1=1'];
    let queryParams = [];

    if (city) {
      whereConditions.push('u.city = ?');
      queryParams.push(city);
    }

    if (search) {
      whereConditions.push('(h.hospital_name LIKE ? OR u.name LIKE ? OR u.email LIKE ?)');
      queryParams.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    const hospitals = await query(`
      SELECT 
        h.hospital_id,
        h.hospital_name,
        h.address,
        h.license_number,
        u.name,
        u.email,
        u.phone,
        u.city,
        u.created_at,
        (SELECT COUNT(*) FROM blood_requests br WHERE br.hospital_id = h.hospital_id) as total_requests,
        (SELECT COUNT(*) FROM blood_requests br WHERE br.hospital_id = h.hospital_id AND br.status = 'pending') as pending_requests
      FROM hospitals h
      JOIN users u ON h.user_id = u.user_id
      WHERE ${whereConditions.join(' AND ')}
      ORDER BY u.created_at DESC
      LIMIT ? OFFSET ?
    `, [...queryParams, parseInt(limit), offset]);

    const total = await query(`
      SELECT COUNT(*) as total
      FROM hospitals h
      JOIN users u ON h.user_id = u.user_id
      WHERE ${whereConditions.join(' AND ')}
    `, queryParams);

    res.json({
      success: true,
      data: {
        hospitals,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: total[0].total,
          pages: Math.ceil(total[0].total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get hospitals error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get hospitals'
    });
  }
};

// Get all blood camps
const getCamps = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, city } = req.query;
    const offset = (page - 1) * limit;

    let whereConditions = ['1=1'];
    let queryParams = [];

    if (status) {
      whereConditions.push('bc.status = ?');
      queryParams.push(status);
    }

    if (city) {
      whereConditions.push('bc.city = ?');
      queryParams.push(city);
    }

    const camps = await query(`
      SELECT 
        bc.*,
        (SELECT COUNT(*) FROM camp_registrations cr WHERE cr.camp_id = bc.camp_id AND cr.status IN ('registered', 'confirmed')) as registered_count,
        (SELECT COUNT(*) FROM donations dn WHERE dn.camp_id = bc.camp_id) as donations_count,
        (SELECT SUM(dn.units_collected) FROM donations dn WHERE dn.camp_id = bc.camp_id) as total_units_collected
      FROM blood_camps bc
      WHERE ${whereConditions.join(' AND ')}
      ORDER BY bc.camp_date DESC
      LIMIT ? OFFSET ?
    `, [...queryParams, parseInt(limit), offset]);

    const total = await query(`
      SELECT COUNT(*) as total
      FROM blood_camps bc
      WHERE ${whereConditions.join(' AND ')}
    `, queryParams);

    res.json({
      success: true,
      data: {
        camps,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: total[0].total,
          pages: Math.ceil(total[0].total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get camps error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get camps'
    });
  }
};

// Get all blood requests
const getRequests = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, blood_group, urgency } = req.query;
    const offset = (page - 1) * limit;

    let whereConditions = ['1=1'];
    let queryParams = [];

    if (status) {
      whereConditions.push('br.status = ?');
      queryParams.push(status);
    }

    if (blood_group) {
      whereConditions.push('br.blood_group = ?');
      queryParams.push(blood_group);
    }

    if (urgency) {
      whereConditions.push('br.urgency_level = ?');
      queryParams.push(urgency);
    }

    const requests = await query(`
      SELECT
        br.*,
        h.hospital_name,
        h.address,
        u.city,
        bi.units_available
      FROM blood_requests br
      JOIN hospitals h ON br.hospital_id = h.hospital_id
      JOIN users u ON h.user_id = u.user_id
      LEFT JOIN blood_inventory bi ON br.blood_group = bi.blood_group
      WHERE ${whereConditions.join(' AND ')}
      ORDER BY br.request_date DESC
      LIMIT ? OFFSET ?
    `, [...queryParams, parseInt(limit), offset]);

    const total = await query(`
      SELECT COUNT(*) as total
      FROM blood_requests br
      JOIN hospitals h ON br.hospital_id = h.hospital_id
      WHERE ${whereConditions.join(' AND ')}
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
    console.error('Get requests error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get requests'
    });
  }
};

// Update blood inventory
const updateInventory = async (req, res) => {
  try {
    const { blood_group, units_available } = req.body;

    // Validate blood group
    const validGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    if (!validGroups.includes(blood_group)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid blood group'
      });
    }

    // Update inventory
    await query(
      'UPDATE blood_inventory SET units_available = ? WHERE blood_group = ?',
      [units_available, blood_group]
    );

    res.json({
      success: true,
      message: 'Blood inventory updated successfully'
    });
  } catch (error) {
    console.error('Update inventory error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update inventory'
    });
  }
};

// Approve blood request
const approveRequest = async (req, res) => {
  try {
    const { request_id } = req.params;
    const { units_approved } = req.body;

    // Get request details
    const requests = await query(`
      SELECT br.*, bi.units_available, bi.units_reserved
      FROM blood_requests br
      JOIN blood_inventory bi ON br.blood_group = bi.blood_group
      WHERE br.request_id = ? AND br.status = 'pending'
    `, [request_id]);

    if (requests.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Request not found or cannot be approved'
      });
    }

    const request = requests[0];
    const availableUnits = request.units_available - request.units_reserved;

    if (units_approved > availableUnits) {
      return res.status(400).json({
        success: false,
        message: `Insufficient blood units. Only ${availableUnits} units available.`
      });
    }

    // Use transaction for approval
    await transaction(async (connection) => {
      // Update request status
      await connection.execute(
        'UPDATE blood_requests SET status = "approved", units_approved = ?, approval_date = DATETIME(\'now\') WHERE request_id = ?',
        [units_approved, request_id]
      );

      // Reserve blood units
      await connection.execute(
        'UPDATE blood_inventory SET units_reserved = units_reserved + ? WHERE blood_group = ?',
        [units_approved, request.blood_group]
      );

      // Get hospital user_id for notification
      const hospitalUsers = await connection.query(
        'SELECT user_id FROM hospitals WHERE hospital_id = ?',
        [request.hospital_id]
      );

      // Create notification for hospital
      if (hospitalUsers.length > 0) {
        await connection.execute(
          'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
          [hospitalUsers[0].user_id, 'Blood Request Approved',
           `Your request for ${units_approved} units of ${request.blood_group} blood has been approved`, 'success']
        );
      }
    });

    res.json({
      success: true,
      message: 'Blood request approved successfully'
    });
  } catch (error) {
    console.error('Approve request error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to approve request'
    });
  }
};

// Reject blood request
const rejectRequest = async (req, res) => {
  try {
    const { request_id } = req.params;
    const { rejection_reason } = req.body;

    // Get request details
    const requests = await query(
      'SELECT * FROM blood_requests WHERE request_id = ? AND status = "pending"',
      [request_id]
    );

    if (requests.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Request not found or cannot be rejected'
      });
    }

    const request = requests[0];

    // Update request status
    await query(
      'UPDATE blood_requests SET status = "rejected", rejection_reason = ?, approval_date = DATETIME(\'now\') WHERE request_id = ?',
      [rejection_reason, request_id]
    );

    // Get hospital user_id for notification
    const hospitalUsers = await query(
      'SELECT user_id FROM hospitals WHERE hospital_id = ?',
      [request.hospital_id]
    );

    // Create notification for hospital
    if (hospitalUsers.length > 0) {
      await query(
        'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
        [hospitalUsers[0].user_id, 'Blood Request Rejected',
         `Your blood request has been rejected. Reason: ${rejection_reason}`, 'error']
      );
    }

    res.json({
      success: true,
      message: 'Blood request rejected successfully'
    });
  } catch (error) {
    console.error('Reject request error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reject request'
    });
  }
};

// Create new blood camp
const createCamp = async (req, res) => {
  try {
    const { title, location, state, city, camp_date, camp_time, organizer, capacity, description } = req.body;

    // Create camp
    const result = await new Promise((resolve, reject) => {
      db.run(`
        INSERT INTO blood_camps (title, location, state, city, camp_date, camp_time, organizer, capacity, description)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [title, location, state, city, camp_date, camp_time, organizer, capacity, description], function(err) {
        if (err) reject(err);
        else resolve({ lastID: this.lastID });
      });
    });

    res.status(201).json({
      success: true,
      message: 'Blood camp created successfully',
      data: {
        camp_id: result.lastID
      }
    });
  } catch (error) {
    console.error('Create camp error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create camp'
    });
  }
};

module.exports = {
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
};
