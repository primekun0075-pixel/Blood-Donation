const { db } = require('./models/db');

async function checkDatabase() {
  try {
    console.log('Checking database tables...');
    
    db.all('SELECT name FROM sqlite_master WHERE type="table"', (err, tables) => {
      if (err) {
        console.error('Error:', err);
      } else {
        console.log('Tables found:');
        tables.forEach(table => console.log('-', table.name));
        
        // Check if blood_requests table exists
        db.all('SELECT COUNT(*) as count FROM blood_requests LIMIT 1', (err, result) => {
          if (err) {
            console.log('blood_requests table error:', err.message);
          } else {
            console.log('blood_requests table exists');
          }
          
          // Check if blood_inventory table exists
          db.all('SELECT COUNT(*) as count FROM blood_inventory LIMIT 1', (err, result) => {
            if (err) {
              console.log('blood_inventory table error:', err.message);
            } else {
              console.log('blood_inventory table exists');
            }
            
            // Check if notifications table exists
            db.all('SELECT COUNT(*) as count FROM notifications LIMIT 1', (err, result) => {
              if (err) {
                console.log('notifications table error:', err.message);
              } else {
                console.log('notifications table exists');
              }
              
              process.exit();
            });
          });
        });
      }
    });
  } catch (error) {
    console.error('Error:', error);
    process.exit();
  }
}

checkDatabase();
