const { db } = require('../models/db');

// Migration script to add state and city columns to blood_inventory table
const updateBloodInventory = async () => {
  console.log('🔄 Updating blood inventory table with location fields...');
  
  try {
    // Check if state and city columns exist
    const tableInfo = await new Promise((resolve, reject) => {
      db.all("PRAGMA table_info(blood_inventory)", (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
    
    const hasStateColumn = tableInfo.some(column => column.name === 'state');
    const hasCityColumn = tableInfo.some(column => column.name === 'city');
    
    if (!hasStateColumn) {
      await new Promise((resolve, reject) => {
        db.run('ALTER TABLE blood_inventory ADD COLUMN state TEXT', (err) => {
          if (err) reject(err);
          else resolve();
        });
      });
      console.log('✅ State column added to blood_inventory');
    }
    
    if (!hasCityColumn) {
      await new Promise((resolve, reject) => {
        db.run('ALTER TABLE blood_inventory ADD COLUMN city TEXT', (err) => {
          if (err) reject(err);
          else resolve();
        });
      });
      console.log('✅ City column added to blood_inventory');
    }
    
    // Update existing inventory records to have default locations
    await new Promise((resolve, reject) => {
      db.run('UPDATE blood_inventory SET state = "Maharashtra", city = "Mumbai" WHERE state IS NULL', (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
    console.log('✅ Existing inventory records updated with default location');
    
    console.log('🎉 Blood inventory migration completed successfully!');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
};

// Run migration
updateBloodInventory();
