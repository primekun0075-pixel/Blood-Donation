const { query } = require('../models/db');

// Get all camps with registration counts
const getAllCamps = async (req, res) => {
  try {
    const { page = 1, limit = 10, state, city, status } = req.query;
    const offset = (page - 1) * limit;

    let whereConditions = ['1=1'];
    let queryParams = [];

    if (state) {
      whereConditions.push('state = ?');
      queryParams.push(state);
    }

    if (city) {
      whereConditions.push('city = ?');
      queryParams.push(city);
    }

    if (status) {
      whereConditions.push('status = ?');
      queryParams.push(status);
    }

    const camps = await query(`
      SELECT 
        camp_id,
        title,
        location,
        state,
        city,
        camp_date,
        camp_time,
        organizer,
        capacity,
        description,
        status,
        created_at,
        (SELECT COUNT(*) FROM camp_registrations cr WHERE cr.camp_id = bc.camp_id AND cr.status IN ('registered', 'confirmed')) as registered_count,
        (SELECT COUNT(*) FROM donations dn WHERE dn.camp_id = bc.camp_id) as donations_count,
        (capacity - (SELECT COUNT(*) FROM camp_registrations cr WHERE cr.camp_id = bc.camp_id AND cr.status IN ('registered', 'confirmed'))) as available_slots
      FROM blood_camps bc
      WHERE ${whereConditions.join(' AND ')}
      ORDER BY bc.camp_date ASC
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

// Get camp details with registrations
const getCampDetails = async (req, res) => {
  try {
    const { camp_id } = req.params;

    // Get camp information
    const camps = await query(`
      SELECT 
        bc.*,
        (SELECT COUNT(*) FROM camp_registrations cr WHERE cr.camp_id = bc.camp_id AND cr.status IN ('registered', 'confirmed')) as registered_count,
        (SELECT COUNT(*) FROM donations dn WHERE dn.camp_id = bc.camp_id) as donations_count,
        (SELECT SUM(dn.units_collected) FROM donations dn WHERE dn.camp_id = bc.camp_id) as total_units_collected
      FROM blood_camps bc
      WHERE bc.camp_id = ?
    `, [camp_id]);

    if (camps.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Camp not found'
      });
    }

    const camp = camps[0];

    // Get registered donors
    const registrations = await query(`
      SELECT 
        cr.registration_id,
        cr.registration_date,
        cr.status,
        cr.notes,
        d.donor_id,
        d.blood_group,
        d.age,
        d.weight,
        u.name,
        u.email,
        u.phone
      FROM camp_registrations cr
      JOIN donors d ON cr.donor_id = d.donor_id
      JOIN users u ON d.user_id = u.user_id
      WHERE cr.camp_id = ?
      ORDER BY cr.registration_date ASC
    `, [camp_id]);

    // Get donations from this camp
    const donations = await query(`
      SELECT 
        dn.donation_id,
        dn.donation_date,
        dn.blood_group,
        dn.units_collected,
        dn.status,
        d.donor_id,
        u.name as donor_name
      FROM donations dn
      JOIN donors d ON dn.donor_id = d.donor_id
      JOIN users u ON d.user_id = u.user_id
      WHERE dn.camp_id = ?
      ORDER BY dn.donation_date ASC
    `, [camp_id]);

    res.json({
      success: true,
      data: {
        camp,
        registrations,
        donations
      }
    });
  } catch (error) {
    console.error('Get camp details error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get camp details'
    });
  }
};

// Update camp status
const updateCampStatus = async (req, res) => {
  try {
    const { camp_id } = req.params;
    const { status } = req.body;

    const validStatuses = ['upcoming', 'ongoing', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      });
    }

    await query(
      'UPDATE blood_camps SET status = ? WHERE camp_id = ?',
      [status, camp_id]
    );

    res.json({
      success: true,
      message: 'Camp status updated successfully'
    });
  } catch (error) {
    console.error('Update camp status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update camp status'
    });
  }
};

// Get camp statistics
const getCampStats = async (req, res) => {
  try {
    const stats = await query(`
      SELECT 
        COUNT(*) as total_camps,
        COUNT(CASE WHEN status = 'upcoming' THEN 1 END) as upcoming_camps,
        COUNT(CASE WHEN status = 'ongoing' THEN 1 END) as ongoing_camps,
        COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed_camps,
        COUNT(CASE WHEN status = 'cancelled' THEN 1 END) as cancelled_camps,
        SUM(CASE WHEN camp_date >= DATE('now') THEN capacity ELSE 0 END) as upcoming_capacity,
        SUM(capacity) as total_capacity
      FROM blood_camps
    `);

    res.json({
      success: true,
      data: stats[0]
    });
  } catch (error) {
    console.error('Get camp stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get camp statistics'
    });
  }
};

// Get inventory data for camp locations
const getCampInventory = async (req, res) => {
  try {
    const { state, city } = req.query;

    let whereConditions = [];
    let queryParams = [];

    if (state) {
      whereConditions.push('state = ?');
      queryParams.push(state);
    }

    if (city) {
      whereConditions.push('city = ?');
      queryParams.push(city);
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    const inventory = await query(`
      SELECT 
        blood_group,
        state,
        city,
        units_available,
        units_reserved,
        (units_available - units_reserved) as available_units,
        CASE 
          WHEN (units_available - units_reserved) < 10 THEN 'critical'
          WHEN (units_available - units_reserved) < 25 THEN 'low'
          WHEN (units_available - units_reserved) < 50 THEN 'medium'
          ELSE 'sufficient'
        END as status_level,
        last_updated
      FROM blood_inventory
      ${whereClause}
      ORDER BY blood_group
    `, queryParams);

    res.json({
      success: true,
      data: inventory
    });
  } catch (error) {
    console.error('Get camp inventory error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get camp inventory'
    });
  }
};

module.exports = {
  getAllCamps,
  getCampDetails,
  updateCampStatus,
  getCampInventory,
  getCampStats
};
