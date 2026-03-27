const fs = require('fs');
const path = require('path');
const { db, query } = require('../models/db');

// Helper function for insert/update/delete
const execute = (sql, params) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
};

const initDatabase = async () => {
  console.log('🔄 Initializing database...');
  
  const schemaPath = path.join(__dirname, '..', 'database', 'sqlite_schema.sql');
  
  if (!fs.existsSync(schemaPath)) {
    console.error('❌ Schema file not found at:', schemaPath);
    process.exit(1);
  }
  
  const schema = fs.readFileSync(schemaPath, 'utf8');
  
  // Split schema into individual statements
  const statements = schema
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0);
  
  console.log(`📋 Found ${statements.length} SQL statements to execute`);
  
  let successCount = 0;
  let errorCount = 0;
  
  for (let i = 0; i < statements.length; i++) {
    const statement = statements[i] + ';';
    try {
      await new Promise((resolve, reject) => {
        db.run(statement, (err) => {
          if (err) {
            // Ignore "already exists" errors for tables and indexes
            if (err.message.includes('already exists') || 
                err.message.includes('duplicate column name')) {
              resolve();
            } else {
              reject(err);
            }
          } else {
            resolve();
          }
        });
      });
      successCount++;
    } catch (err) {
      console.error(`❌ Error executing statement ${i + 1}:`, err.message);
      errorCount++;
    }
  }
  
  console.log(`✅ Database initialization complete: ${successCount} succeeded, ${errorCount} errors`);
  
  // Verify tables were created
  const tables = await query("SELECT name FROM sqlite_master WHERE type='table'");
  console.log('📊 Created tables:', tables.map(t => t.name).join(', '));
  
  // Check if admin user exists
  const adminUser = await query("SELECT * FROM users WHERE email = 'admin@bloodbank.com'");
  if (adminUser.length === 0) {
    console.log('⚠️  Admin user not found, creating default admin...');
    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    await execute(
      `INSERT INTO users (name, email, password, role, phone, city) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      ['System Administrator', 'admin@bloodbank.com', hashedPassword, 'admin', '1234567890', 'System']
    );
    console.log('✅ Default admin user created');
  }
  
  // Check inventory
  const inventory = await query("SELECT COUNT(*) as count FROM blood_inventory");
  if (inventory[0].count === 0) {
    console.log('⚠️  Blood inventory empty, initializing...');
    const bloodGroups = [
      ['A+', 50, 0], ['A-', 30, 0], ['B+', 45, 0], ['B-', 25, 0],
      ['AB+', 20, 0], ['AB-', 15, 0], ['O+', 60, 0], ['O-', 35, 0]
    ];
    
    for (const [group, available, reserved] of bloodGroups) {
      await execute(
        'INSERT INTO blood_inventory (blood_group, units_available, units_reserved) VALUES (?, ?, ?)',
        [group, available, reserved]
      );
    }
    console.log('✅ Blood inventory initialized');
  }
  
  console.log('🎉 Database is ready!');
};

// Run initialization
initDatabase()
  .then(() => {
    console.log('\n✨ Database setup complete!');
    process.exit(0);
  })
  .catch((err) => {
    console.error('❌ Database initialization failed:', err);
    process.exit(1);
  });
