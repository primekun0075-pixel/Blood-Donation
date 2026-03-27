const { db } = require('../models/db');

// Populate location-specific inventory data
const populateLocationInventory = async () => {
  console.log('🔄 Populating location-specific blood inventory...');
  
  try {
    const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    
    // Major Indian cities with their blood inventory
    const locations = [
      { state: 'Maharashtra', city: 'Mumbai' },
      { state: 'Maharashtra', city: 'Pune' },
      { state: 'Karnataka', city: 'Bengaluru' },
      { state: 'Tamil Nadu', city: 'Chennai' },
      { state: 'Delhi', city: 'New Delhi' },
      { state: 'Uttar Pradesh', city: 'Lucknow' },
      { state: 'West Bengal', city: 'Kolkata' },
      { state: 'Gujarat', city: 'Ahmedabad' },
      { state: 'Andhra Pradesh', city: 'Visakhapatnam' },
      { state: 'Telangana', city: 'Hyderabad' },
      { state: 'Rajasthan', city: 'Jaipur' },
      { state: 'Punjab', city: 'Ludhiana' },
      { state: 'Haryana', city: 'Gurugram' },
      { state: 'Madhya Pradesh', city: 'Bhopal' },
      { state: 'Odisha', city: 'Bhubaneswar' }
    ];

    // Clear existing location-specific inventory
    await new Promise((resolve, reject) => {
      db.run('DELETE FROM blood_inventory WHERE state IS NOT NULL', (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    // Insert inventory data for each location
    for (const location of locations) {
      for (const bloodGroup of bloodGroups) {
        // Generate random inventory levels
        const unitsAvailable = Math.floor(Math.random() * 200) + 50; // 50-250 units
        const unitsReserved = Math.floor(Math.random() * 50); // 0-50 reserved units
        
        await new Promise((resolve, reject) => {
          db.run(
            'INSERT INTO blood_inventory (blood_group, state, city, units_available, units_reserved) VALUES (?, ?, ?, ?, ?)',
            [bloodGroup, location.state, location.city, unitsAvailable, unitsReserved],
            (err) => {
              if (err) reject(err);
              else resolve();
            }
          );
        });
      }
    }

    console.log('✅ Location-specific inventory populated successfully!');
    
    // Show summary
    const summary = await new Promise((resolve, reject) => {
      db.all(`
        SELECT state, city, COUNT(*) as blood_types, 
               SUM(units_available) as total_available,
               SUM(units_reserved) as total_reserved
        FROM blood_inventory 
        WHERE state IS NOT NULL 
        GROUP BY state, city 
        ORDER BY state, city
      `, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });

    console.log('\n📊 Inventory Summary by Location:');
    summary.forEach(row => {
      console.log(`${row.city}, ${row.state}: ${row.blood_types} blood types, ${row.total_available} available, ${row.total_reserved} reserved`);
    });

    console.log('\n🎉 Inventory population completed successfully!');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Population failed:', error);
    process.exit(1);
  }
};

// Run population
populateLocationInventory();
