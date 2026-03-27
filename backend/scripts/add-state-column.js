const { db } = require('../models/db');

// Migration script to add state column to users table
const addStateColumn = async () => {
  console.log('🔄 Adding state column to users table...');
  
  try {
    // Check if state column already exists
    const tableInfo = await new Promise((resolve, reject) => {
      db.all("PRAGMA table_info(users)", (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
    
    const hasStateColumn = tableInfo.some(column => column.name === 'state');
    
    if (!hasStateColumn) {
      // Add state column
      await new Promise((resolve, reject) => {
        db.run('ALTER TABLE users ADD COLUMN state TEXT', (err) => {
          if (err) reject(err);
          else resolve();
        });
      });
      
      console.log('✅ State column added successfully');
    } else {
      console.log('ℹ️  State column already exists');
    }
    
    console.log('🎉 Migration completed successfully!');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
};

// Run migration
addStateColumn();
