const { query, transaction } = require('../models/db');

// Get current blood inventory
const getInventory = async (req, res) => {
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
      ORDER BY state, city, blood_group
    `, queryParams);

    // Get total statistics
    let statsQuery = 'SELECT SUM(units_available) as total_units, SUM(units_reserved) as total_reserved, SUM(units_available - units_reserved) as total_available FROM blood_inventory';
    let statsParams = [];
    
    if (whereConditions.length > 0) {
      statsQuery += ` WHERE ${whereConditions.join(' AND ')}`;
      statsParams = queryParams;
    }

    const stats = await query(statsQuery, statsParams);

    res.json({
      success: true,
      data: {
        inventory,
        stats: stats[0]
      }
    });
  } catch (error) {
    console.error('Get inventory error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get inventory'
    });
  }
};

// Update inventory levels
const updateInventory = async (req, res) => {
  try {
    const { updates } = req.body; // Array of { blood_group, units_available }

    if (!Array.isArray(updates) || updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid updates data'
      });
    }

    // Validate blood groups
    const validGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    for (const update of updates) {
      if (!validGroups.includes(update.blood_group)) {
        return res.status(400).json({
          success: false,
          message: `Invalid blood group: ${update.blood_group}`
        });
      }

      if (typeof update.units_available !== 'number' || update.units_available < 0) {
        return res.status(400).json({
          success: false,
          message: `Invalid units_available for ${update.blood_group}`
        });
      }
    }

    // Update each blood group
    await transaction(async (connection) => {
      for (const update of updates) {
        await connection.execute(
          'UPDATE blood_inventory SET units_available = ? WHERE blood_group = ?',
          [update.units_available, update.blood_group]
        );
      }
    });

    res.json({
      success: true,
      message: 'Inventory updated successfully'
    });
  } catch (error) {
    console.error('Update inventory error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update inventory'
    });
  }
};

// Record donation and update inventory
const recordDonation = async (req, res) => {
  try {
    const { donor_id, camp_id, blood_group, units_collected, donation_date } = req.body;

    // Validate inputs
    if (!donor_id || !blood_group || !units_collected || !donation_date) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }

    // Use transaction for donation recording
    await transaction(async (connection) => {
      // Insert donation record
      await connection.execute(
        'INSERT INTO donations (donor_id, camp_id, blood_group, donation_date, units_collected, status) VALUES (?, ?, ?, ?, ?, "completed")',
        [donor_id, camp_id, blood_group, donation_date, units_collected]
      );

      // Update blood inventory
      await connection.execute(
        'UPDATE blood_inventory SET units_available = units_available + ? WHERE blood_group = ?',
        [units_collected, blood_group]
      );

      // Update donor's last donation date and total donations
      await connection.execute(
        'UPDATE donors SET last_donation_date = ?, total_donations = total_donations + 1 WHERE donor_id = ?',
        [donation_date, donor_id]
      );

      // Update camp registration status if exists
      if (camp_id) {
        await connection.execute(
          'UPDATE camp_registrations SET status = "completed" WHERE donor_id = ? AND camp_id = ?',
          [donor_id, camp_id]
        );
      }
    });

    res.json({
      success: true,
      message: 'Donation recorded successfully'
    });
  } catch (error) {
    console.error('Record donation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to record donation'
    });
  }
};

// Fulfill blood request and update inventory
const fulfillRequest = async (req, res) => {
  try {
    const { request_id } = req.params;

    // Get request details
    const requests = await query(`
      SELECT br.*, bi.units_available, bi.units_reserved
      FROM blood_requests br
      JOIN blood_inventory bi ON br.blood_group = bi.blood_group
      WHERE br.request_id = ? AND br.status = 'approved'
    `, [request_id]);

    if (requests.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Request not found or cannot be fulfilled'
      });
    }

    const request = requests[0];

    // Use transaction for fulfillment
    await transaction(async (connection) => {
      // Update request status
      await connection.execute(
        'UPDATE blood_requests SET status = "fulfilled", fulfillment_date = DATETIME(\'now\') WHERE request_id = ?',
        [request_id]
      );

      // Update inventory - decrease available units and reserved units
      await connection.execute(
        'UPDATE blood_inventory SET units_available = units_available - ?, units_reserved = units_reserved - ? WHERE blood_group = ?',
        [request.units_approved, request.units_approved, request.blood_group]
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
          [hospitalUsers[0].user_id, 'Blood Request Fulfilled',
           `Your request for ${request.units_approved} units of ${request.blood_group} blood has been fulfilled`, 'success']
        );
      }
    });

    res.json({
      success: true,
      message: 'Blood request fulfilled successfully'
    });
  } catch (error) {
    console.error('Fulfill request error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fulfill request'
    });
  }
};

// Get inventory history/transactions
const getInventoryHistory = async (req, res) => {
  try {
    const { page = 1, limit = 20, blood_group, date_from, date_to } = req.query;
    const offset = (page - 1) * limit;

    let whereConditions = ['1=1'];
    let queryParams = [];

    if (blood_group) {
      whereConditions.push('dn.blood_group = ?');
      queryParams.push(blood_group);
    }

    if (date_from) {
      whereConditions.push('dn.donation_date >= ?');
      queryParams.push(date_from);
    }

    if (date_to) {
      whereConditions.push('dn.donation_date <= ?');
      queryParams.push(date_to);
    }

    // Get donations (inventory additions)
    const donations = await query(`
      SELECT
        'donation' as transaction_type,
        dn.donation_id as transaction_id,
        dn.blood_group,
        units_collected as units,
        donation_date as transaction_date,
        u.name as donor_name,
        bc.title as camp_title
      FROM donations dn
      JOIN donors d ON dn.donor_id = d.donor_id
      JOIN users u ON d.user_id = u.user_id
      LEFT JOIN blood_camps bc ON dn.camp_id = bc.camp_id
      WHERE ${whereConditions.join(' AND ')}
    `, queryParams);

    // Get fulfilled requests (inventory deductions)
    const fulfilledRequests = await query(`
      SELECT 
        'fulfillment' as transaction_type,
        request_id as transaction_id,
        blood_group,
        units_approved as units,
        fulfillment_date as transaction_date,
        h.hospital_name as recipient_name,
        NULL as camp_title
      FROM blood_requests br
      JOIN hospitals h ON br.hospital_id = h.hospital_id
      WHERE br.status = 'fulfilled' AND fulfillment_date IS NOT NULL
      ${blood_group ? 'AND br.blood_group = ?' : ''}
      ${date_from ? 'AND br.fulfillment_date >= ?' : ''}
      ${date_to ? 'AND br.fulfillment_date <= ?' : ''}
    `, blood_group ? [blood_group, ...(date_from ? [date_from] : []), ...(date_to ? [date_to] : [])] : 
        [...(date_from ? [date_from] : []), ...(date_to ? [date_to] : [])]);

    // Combine and sort transactions
    const allTransactions = [...donations, ...fulfilledRequests]
      .sort((a, b) => new Date(b.transaction_date) - new Date(a.transaction_date))
      .slice(offset, offset + parseInt(limit));

    const total = donations.length + fulfilledRequests.length;

    res.json({
      success: true,
      data: {
        transactions: allTransactions,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get inventory history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get inventory history'
    });
  }
};

// Get inventory alerts
const getInventoryAlerts = async (req, res) => {
  try {
    const alerts = await query(`
      SELECT 
        blood_group,
        units_available,
        units_reserved,
        (units_available - units_reserved) as available_units,
        CASE 
          WHEN (units_available - units_reserved) < 10 THEN 'critical'
          WHEN (units_available - units_reserved) < 25 THEN 'low'
          ELSE 'normal'
        END as alert_level,
        last_updated
      FROM blood_inventory
      WHERE (units_available - units_reserved) < 25
      ORDER BY (units_available - units_reserved) ASC
    `);

    res.json({
      success: true,
      data: alerts
    });
  } catch (error) {
    console.error('Get inventory alerts error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get inventory alerts'
    });
  }
};

module.exports = {
  getInventory,
  updateInventory,
  recordDonation,
  fulfillRequest,
  getInventoryHistory,
  getInventoryAlerts
};
