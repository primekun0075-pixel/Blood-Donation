const { query } = require('./models/db');

async function testDashboard() {
  try {
    console.log('Testing hospital dashboard queries...');
    
    // Test with a known hospital user_id (assuming user_id 16 is a hospital)
    const userId = 16; // This should be a hospital user
    
    console.log(`Testing with user_id: ${userId}`);
    
    // Get hospital information
    const hospitals = await query(`
      SELECT h.*, u.name, u.email, u.phone, u.city
      FROM hospitals h
      JOIN users u ON h.user_id = u.user_id
      WHERE h.user_id = ?
    `, [userId]);

    console.log('Hospital query result:', hospitals.length, 'records');
    if (hospitals.length > 0) {
      console.log('Hospital:', hospitals[0].hospital_name);
    }

    // Get recent blood requests
    const requests = await query(`
      SELECT br.*, bi.units_available
      FROM blood_requests br
      LEFT JOIN blood_inventory bi ON br.blood_group = bi.blood_group
      WHERE br.hospital_id = ?
      ORDER BY br.request_date DESC
      LIMIT 10
    `, [hospitals[0]?.hospital_id || 1]);

    console.log('Requests query result:', requests.length, 'records');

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
    `, [hospitals[0]?.hospital_id || 1]);

    console.log('Stats query result:', stats.length, 'records');
    if (stats.length > 0) {
      console.log('Stats:', stats[0]);
    }

    // Get blood inventory
    const inventory = await query(`
      SELECT blood_group, units_available, units_reserved
      FROM blood_inventory
      ORDER BY blood_group
    `);

    console.log('Inventory query result:', inventory.length, 'records');

    // Get notifications
    const notifications = await query(`
      SELECT notification_id, title, message, type, is_read, created_at
      FROM notifications
      WHERE user_id = ? AND is_read = false
      ORDER BY created_at DESC
      LIMIT 5
    `, [userId]);

    console.log('Notifications query result:', notifications.length, 'records');

    console.log('✅ All dashboard queries completed successfully');
    
  } catch (error) {
    console.error('❌ Dashboard test error:', error);
  } finally {
    process.exit();
  }
}

testDashboard();
