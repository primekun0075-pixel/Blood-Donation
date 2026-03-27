const bcrypt = require('bcryptjs');
const { db } = require('./models/db');

async function createTestUsers() {
  try {
    console.log('Creating test users...');

    // Create admin user
    const adminPassword = await bcrypt.hash('admin123', 10);
    await db.run(
      `INSERT OR IGNORE INTO users (name, email, password, role, phone, city) VALUES (?, ?, ?, ?, ?, ?)`,
      ['System Administrator', 'admin@bloodbank.com', adminPassword, 'admin', '1234567890', 'System']
    );

    // Create hospital user (KIMS Hospital)
    const hospitalPassword = await bcrypt.hash('hospital123', 10);
    const hospitalResult = await db.run(
      `INSERT OR IGNORE INTO users (name, email, password, role, phone, state, city) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      ['Dr. Rajesh Kumar', 'kims@hospital.com', hospitalPassword, 'hospital', '+91-40-23456789', 'Telangana', 'Hyderabad']
    );

    if (hospitalResult.lastID) {
      await db.run(
        `INSERT OR IGNORE INTO hospitals (user_id, hospital_name, address, license_number) VALUES (?, ?, ?, ?)`,
        [hospitalResult.lastID, 'KIMS Hospital', 'Minister Road, Begumpet', 'TS-HOS-001']
      );
    }

    // Create another hospital user (Lilavati Hospital)
    const hospitalPassword2 = await bcrypt.hash('hospital123', 10);
    const hospitalResult2 = await db.run(
      `INSERT OR IGNORE INTO users (name, email, password, role, phone, state, city) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      ['Dr. Anita Desai', 'lilavati@hospital.com', hospitalPassword2, 'hospital', '+91-22-23456789', 'Maharashtra', 'Mumbai']
    );

    if (hospitalResult2.lastID) {
      await db.run(
        `INSERT OR IGNORE INTO hospitals (user_id, hospital_name, address, license_number) VALUES (?, ?, ?, ?)`,
        [hospitalResult2.lastID, 'Lilavati Hospital', 'Bandra West, SV Road', 'MH-HOS-002']
      );
    }

    // Create donor user
    const donorPassword = await bcrypt.hash('donor123', 10);
    const donorResult = await db.run(
      `INSERT OR IGNORE INTO users (name, email, password, role, phone, state, city) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      ['Rahul Sharma', 'rahul.donor@email.com', donorPassword, 'donor', '+91-9876543210', 'Telangana', 'Hyderabad']
    );

    if (donorResult.lastID) {
      await db.run(
        `INSERT OR IGNORE INTO donors (user_id, blood_group, age, weight) VALUES (?, ?, ?, ?)`,
        [donorResult.lastID, 'O+', 28, 72]
      );
    }

    // Create another donor user
    const donorPassword2 = await bcrypt.hash('donor123', 10);
    const donorResult2 = await db.run(
      `INSERT OR IGNORE INTO users (name, email, password, role, phone, state, city) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      ['Priya Patel', 'priya.donor@email.com', donorPassword2, 'donor', '+91-9876543211', 'Maharashtra', 'Mumbai']
    );

    if (donorResult2.lastID) {
      await db.run(
        `INSERT OR IGNORE INTO donors (user_id, blood_group, age, weight) VALUES (?, ?, ?, ?)`,
        [donorResult2.lastID, 'A+', 25, 65]
      );
    }

    console.log('✅ Test users created successfully!');
    console.log('\n📋 Login Credentials:');
    console.log('🔑 Admin: admin@bloodbank.com / admin123');
    console.log('🏥 Hospital 1: kims@hospital.com / hospital123');
    console.log('🏥 Hospital 2: lilavati@hospital.com / hospital123');
    console.log('🩸 Donor 1: rahul.donor@email.com / donor123');
    console.log('🩸 Donor 2: priya.donor@email.com / donor123');

  } catch (error) {
    console.error('❌ Error creating test users:', error);
  } finally {
    process.exit();
  }
}

createTestUsers();
