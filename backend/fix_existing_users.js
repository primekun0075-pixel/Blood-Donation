const bcrypt = require('bcryptjs');
const { db } = require('./models/db');

async function fixExistingUsers() {
  try {
    console.log('Fixing existing user passwords...');

    // Fix admin user
    const adminPassword = await bcrypt.hash('admin123', 10);
    await db.run(
      `UPDATE users SET password = ? WHERE email = ?`,
      [adminPassword, 'admin@bloodbank.com']
    );
    console.log('✅ Fixed admin password');

    // Fix bisu user (your original donor)
    const bisuPassword = await bcrypt.hash('password123', 10);
    await db.run(
      `UPDATE users SET password = ? WHERE email = ?`,
      [bisuPassword, 'bisu@gmail.com']
    );
    console.log('✅ Fixed bisu password');

    // Fix kiims medical user
    const kiimsPassword = await bcrypt.hash('password123', 10);
    await db.run(
      `UPDATE users SET password = ? WHERE email = ?`,
      [kiimsPassword, 'kiims@gmail.com']
    );
    console.log('✅ Fixed kiims medical password');

    // Fix hospital users
    const hospitalUsers = [
      'dr.anjali@apollo.com',
      'dr.rajesh@fortis.com', 
      'dr.meera@manipal.com',
      'dr.prakash@aiims.com',
      'dr.kavita@gandhi.com',
      'biswajitsahoo1410@gmail.com',
      'kims@hospital.com',
      'lilavati@hospital.com'
    ];

    for (const email of hospitalUsers) {
      const hospitalPassword = await bcrypt.hash('hospital123', 10);
      await db.run(
        `UPDATE users SET password = ? WHERE email = ?`,
        [hospitalPassword, email]
      );
      console.log(`✅ Fixed ${email} password`);
    }

    // Fix donor users
    const donorUsers = [
      'rahul.donor@email.com',
      'priya.donor@email.com',
      'amit.donor@email.com',
      'sneha.donor@email.com',
      'vikram.donor@email.com'
    ];

    for (const email of donorUsers) {
      const donorPassword = await bcrypt.hash('donor123', 10);
      await db.run(
        `UPDATE users SET password = ? WHERE email = ?`,
        [donorPassword, email]
      );
      console.log(`✅ Fixed ${email} password`);
    }

    console.log('\n🎉 All existing user passwords have been fixed!');
    console.log('\n📋 Updated Login Credentials:');
    console.log('🔑 Admin: admin@bloodbank.com / admin123');
    console.log('🩸 Your Original Donor: bisu@gmail.com / password123');
    console.log('🏥 Your Original Hospital: kiims@gmail.com / password123');
    console.log('\n📋 All Other Users:');
    console.log('🏥 Hospitals: hospital123');
    console.log('🩸 Donors: donor123');

  } catch (error) {
    console.error('❌ Error fixing users:', error);
  } finally {
    process.exit();
  }
}

fixExistingUsers();
