const { db } = require('./models/db');

async function checkUsers() {
  try {
    console.log('Checking existing users in database...');
    
    db.all('SELECT user_id, name, email, role FROM users', (err, rows) => {
      if (err) {
        console.error('Error:', err);
      } else {
        console.log('Existing users:');
        if (rows.length === 0) {
          console.log('No users found in database');
        } else {
          rows.forEach(row => {
            console.log(`${row.user_id}: ${row.name} (${row.email}) - ${row.role}`);
          });
        }
      }
      process.exit();
    });
  } catch (error) {
    console.error('Error:', error);
    process.exit();
  }
}

checkUsers();
