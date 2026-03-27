const { db } = require('./models/db');

async function findHospitalUsers() {
  try {
    console.log('Finding hospital users...');
    
    db.all('SELECT u.user_id, u.name, u.email, u.role, h.hospital_name FROM users u LEFT JOIN hospitals h ON u.user_id = h.user_id WHERE u.role = ?', ['hospital'], (err, rows) => {
      if (err) {
        console.error('Error:', err);
      } else {
        console.log('Hospital users:');
        rows.forEach(row => {
          console.log(`- User ID: ${row.user_id}, Name: ${row.name}, Email: ${row.email}, Hospital: ${row.hospital_name || 'No profile'}`);
        });
      }
      process.exit();
    });
  } catch (error) {
    console.error('Error:', error);
    process.exit();
  }
}

findHospitalUsers();
