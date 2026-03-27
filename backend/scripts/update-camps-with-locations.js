const { db } = require('../models/db');

// Add state column to blood_camps and populate real Indian camp data
const updateCampsWithLocations = async () => {
  console.log('🔄 Updating blood camps with Indian locations...');
  
  try {
    // Check if state column exists
    const tableInfo = await new Promise((resolve, reject) => {
      db.all("PRAGMA table_info(blood_camps)", (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
    
    const hasStateColumn = tableInfo.some(column => column.name === 'state');
    
    if (!hasStateColumn) {
      await new Promise((resolve, reject) => {
        db.run('ALTER TABLE blood_camps ADD COLUMN state TEXT', (err) => {
          if (err) reject(err);
          else resolve();
        });
      });
      console.log('✅ State column added to blood_camps');
    }

    // Clear existing camps
    await new Promise((resolve, reject) => {
      db.run('DELETE FROM blood_camps', (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    // Real Indian blood camp data
    const camps = [
      {
        title: "Mumbai Mega Blood Donation Camp",
        location: "KEM Hospital Ground",
        state: "Maharashtra",
        city: "Mumbai",
        camp_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 7 days from now
        camp_time: "09:00 AM - 05:00 PM",
        organizer: "Maharashtra Blood Bank",
        capacity: 200,
        description: "Join us for the largest blood donation camp in Mumbai. All blood groups needed!"
      },
      {
        title: "Bengaluru Corporate Blood Drive",
        location: "Electronic City Convention Center",
        state: "Karnataka",
        city: "Bengaluru",
        camp_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 14 days from now
        camp_time: "10:00 AM - 04:00 PM",
        organizer: "Karnataka Red Cross Society",
        capacity: 150,
        description: "Corporate blood drive in partnership with major IT companies in Electronic City."
      },
      {
        title: "Chennai Emergency Blood Camp",
        location: "Government General Hospital",
        state: "Tamil Nadu",
        city: "Chennai",
        camp_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 3 days from now
        camp_time: "08:00 AM - 06:00 PM",
        organizer: "Tamil Nadu Blood Bank",
        capacity: 100,
        description: "Emergency blood camp to address critical shortage in Chennai hospitals."
      },
      {
        title: "Delhi National Blood Donation Camp",
        location: "AIIMS Delhi Auditorium",
        state: "Delhi",
        city: "New Delhi",
        camp_date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 10 days from now
        camp_time: "09:00 AM - 05:00 PM",
        organizer: "AIIMS Delhi",
        capacity: 250,
        description: "National level blood donation camp at AIIMS Delhi. All blood groups urgently needed."
      },
      {
        title: "Hyderabad Telangana Blood Camp",
        location: "NIMS Hospital",
        state: "Telangana",
        city: "Hyderabad",
        camp_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 5 days from now
        camp_time: "08:30 AM - 04:30 PM",
        organizer: "Telangana State Blood Bank",
        capacity: 180,
        description: "State-wide blood donation campaign to boost blood reserves across Telangana."
      },
      {
        title: "Kolkata Blood Donation Marathon",
        location: "Salt Lake Stadium",
        state: "West Bengal",
        city: "Kolkata",
        camp_date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 21 days from now
        camp_time: "07:00 AM - 07:00 PM",
        organizer: "West Bengal Blood Bank",
        capacity: 300,
        description: "12-hour blood donation marathon. Come donate and save lives!"
      },
      {
        title: "Pune University Blood Camp",
        location: "Savitribai Phule Pune University",
        state: "Maharashtra",
        city: "Pune",
        camp_date: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 12 days from now
        camp_time: "09:00 AM - 04:00 PM",
        organizer: "Pune Blood Bank",
        capacity: 120,
        description: "University blood donation drive. Students and staff welcome!"
      },
      {
        title: "Ahmedabad Community Blood Camp",
        location: "Civil Hospital Campus",
        state: "Gujarat",
        city: "Ahmedabad",
        camp_date: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 8 days from now
        camp_time: "08:00 AM - 05:00 PM",
        organizer: "Gujarat State Blood Bank",
        capacity: 160,
        description: "Community blood donation camp serving Ahmedabad and surrounding areas."
      }
    ];

    // Insert camp data
    for (const camp of camps) {
      await new Promise((resolve, reject) => {
        db.run(`
          INSERT INTO blood_camps (title, location, state, city, camp_date, camp_time, organizer, capacity, description, status)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'upcoming')
        `, [camp.title, camp.location, camp.state, camp.city, camp.camp_date, camp.camp_time, camp.organizer, camp.capacity, camp.description], (err) => {
          if (err) reject(err);
          else resolve();
        });
      });
    }

    console.log('✅ Real Indian camp data populated successfully!');
    
    // Show summary
    const summary = await new Promise((resolve, reject) => {
      db.all(`
        SELECT state, city, COUNT(*) as camps, SUM(capacity) as total_capacity
        FROM blood_camps 
        GROUP BY state, city 
        ORDER BY state, city
      `, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });

    console.log('\n📊 Camps Summary by Location:');
    summary.forEach(row => {
      console.log(`${row.city}, ${row.state}: ${row.camps} camps, ${row.total_capacity} total capacity`);
    });

    console.log('\n🎉 Camps update completed successfully!');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Update failed:', error);
    process.exit(1);
  }
};

// Run update
updateCampsWithLocations();
