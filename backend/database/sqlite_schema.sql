-- SQLite Schema for Blood Donation Camp Management System

-- Users table (common for all roles)
CREATE TABLE IF NOT EXISTS users (
    user_id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('donor', 'hospital', 'admin')),
    phone TEXT,
    state TEXT,
    city TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index on users
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- Donors table
CREATE TABLE IF NOT EXISTS donors (
    donor_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER UNIQUE NOT NULL,
    blood_group TEXT NOT NULL CHECK (blood_group IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
    age INTEGER NOT NULL,
    weight REAL NOT NULL,
    last_donation_date DATE,
    total_donations INTEGER DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- Create indexes on donors
CREATE INDEX IF NOT EXISTS idx_donors_blood_group ON donors(blood_group);
CREATE INDEX IF NOT EXISTS idx_donors_last_donation ON donors(last_donation_date);
CREATE INDEX IF NOT EXISTS idx_donors_user_id ON donors(user_id);

-- Hospitals table
CREATE TABLE IF NOT EXISTS hospitals (
    hospital_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER UNIQUE NOT NULL,
    hospital_name TEXT NOT NULL,
    address TEXT NOT NULL,
    license_number TEXT,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- Create index on hospitals
CREATE INDEX IF NOT EXISTS idx_hospitals_name ON hospitals(hospital_name);
CREATE INDEX IF NOT EXISTS idx_hospitals_user_id ON hospitals(user_id);

-- Blood camps table
CREATE TABLE IF NOT EXISTS blood_camps (
    camp_id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    location TEXT NOT NULL,
    state TEXT NOT NULL,
    city TEXT NOT NULL,
    camp_date DATE NOT NULL,
    camp_time TEXT NOT NULL,
    organizer TEXT NOT NULL,
    capacity INTEGER NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'ongoing', 'completed', 'cancelled')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes on blood_camps
CREATE INDEX IF NOT EXISTS idx_camp_date ON blood_camps(camp_date);
CREATE INDEX IF NOT EXISTS idx_camp_city ON blood_camps(city);
CREATE INDEX IF NOT EXISTS idx_camp_status ON blood_camps(status);

-- Camp registrations table
CREATE TABLE IF NOT EXISTS camp_registrations (
    registration_id INTEGER PRIMARY KEY AUTOINCREMENT,
    donor_id INTEGER NOT NULL,
    camp_id INTEGER NOT NULL,
    registration_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status TEXT DEFAULT 'registered' CHECK (status IN ('registered', 'confirmed', 'completed', 'cancelled', 'no_show')),
    notes TEXT,
    FOREIGN KEY (donor_id) REFERENCES donors(donor_id) ON DELETE CASCADE,
    FOREIGN KEY (camp_id) REFERENCES blood_camps(camp_id) ON DELETE CASCADE,
    UNIQUE(donor_id, camp_id)
);

-- Create indexes on camp_registrations
CREATE INDEX IF NOT EXISTS idx_reg_donor_camp ON camp_registrations(donor_id, camp_id);
CREATE INDEX IF NOT EXISTS idx_reg_status ON camp_registrations(status);

-- Donations table
CREATE TABLE IF NOT EXISTS donations (
    donation_id INTEGER PRIMARY KEY AUTOINCREMENT,
    donor_id INTEGER NOT NULL,
    camp_id INTEGER,
    blood_group TEXT NOT NULL CHECK (blood_group IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
    donation_date DATE NOT NULL,
    units_collected REAL DEFAULT 1.0,
    status TEXT DEFAULT 'completed' CHECK (status IN ('completed', 'pending', 'failed')),
    staff_notes TEXT,
    FOREIGN KEY (donor_id) REFERENCES donors(donor_id) ON DELETE CASCADE,
    FOREIGN KEY (camp_id) REFERENCES blood_camps(camp_id) ON DELETE SET NULL
);

-- Create indexes on donations
CREATE INDEX IF NOT EXISTS idx_donation_date ON donations(donation_date);
CREATE INDEX IF NOT EXISTS idx_donation_donor ON donations(donor_id);
CREATE INDEX IF NOT EXISTS idx_donation_blood_group ON donations(blood_group);

-- Blood inventory table
CREATE TABLE IF NOT EXISTS blood_inventory (
    inventory_id INTEGER PRIMARY KEY AUTOINCREMENT,
    blood_group TEXT NOT NULL CHECK (blood_group IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
    state TEXT,
    city TEXT,
    units_available REAL DEFAULT 0,
    units_reserved REAL DEFAULT 0,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(blood_group, state, city)
);

-- Create index on blood_inventory
CREATE INDEX IF NOT EXISTS idx_inventory_blood_group ON blood_inventory(blood_group);

-- Blood requests table
CREATE TABLE IF NOT EXISTS blood_requests (
    request_id INTEGER PRIMARY KEY AUTOINCREMENT,
    hospital_id INTEGER NOT NULL,
    blood_group TEXT NOT NULL CHECK (blood_group IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
    units_requested REAL NOT NULL,
    units_approved REAL,
    urgency_level TEXT DEFAULT 'medium' CHECK (urgency_level IN ('low', 'medium', 'high', 'critical')),
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'fulfilled', 'cancelled')),
    request_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    approval_date TIMESTAMP,
    fulfillment_date TIMESTAMP,
    rejection_reason TEXT,
    patient_info TEXT,
    FOREIGN KEY (hospital_id) REFERENCES hospitals(hospital_id) ON DELETE CASCADE
);

-- Create indexes on blood_requests
CREATE INDEX IF NOT EXISTS idx_request_hospital ON blood_requests(hospital_id);
CREATE INDEX IF NOT EXISTS idx_request_status ON blood_requests(status);
CREATE INDEX IF NOT EXISTS idx_request_blood_group ON blood_requests(blood_group);
CREATE INDEX IF NOT EXISTS idx_request_urgency ON blood_requests(urgency_level);
CREATE INDEX IF NOT EXISTS idx_request_date ON blood_requests(request_date);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
    notification_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT DEFAULT 'info' CHECK (type IN ('info', 'success', 'warning', 'error', 'reminder')),
    is_read INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- Create indexes on notifications
CREATE INDEX IF NOT EXISTS idx_notif_user_read ON notifications(user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_notif_created ON notifications(created_at);

-- Insert default admin user (password: admin123 - bcrypt hash)
INSERT OR IGNORE INTO users (name, email, password, role, phone, city) VALUES 
('System Administrator', 'admin@bloodbank.com', '$2b$10$YourHashedPasswordHere', 'admin', '1234567890', 'System');

-- Initialize blood inventory with all blood groups
INSERT OR IGNORE INTO blood_inventory (blood_group, units_available, units_reserved) VALUES 
('A+', 50, 0), 
('A-', 30, 0), 
('B+', 45, 0), 
('B-', 25, 0), 
('AB+', 20, 0), 
('AB-', 15, 0), 
('O+', 60, 0), 
('O-', 35, 0);

-- Create view for donor statistics
CREATE VIEW IF NOT EXISTS donor_stats AS 
SELECT 
    d.donor_id,
    d.blood_group,
    d.age,
    d.weight,
    d.last_donation_date,
    d.total_donations,
    COUNT(DISTINCT cr.camp_id) as camps_registered,
    COUNT(DISTINCT dn.donation_id) as actual_donations,
    u.name,
    u.email,
    u.city
FROM donors d
LEFT JOIN users u ON d.user_id = u.user_id
LEFT JOIN camp_registrations cr ON d.donor_id = cr.donor_id
LEFT JOIN donations dn ON d.donor_id = dn.donor_id
GROUP BY d.donor_id;

-- Create view for hospital statistics
CREATE VIEW IF NOT EXISTS hospital_stats AS 
SELECT 
    h.hospital_id,
    h.hospital_name,
    h.address,
    COUNT(DISTINCT br.request_id) as total_requests,
    COUNT(DISTINCT CASE WHEN br.status = 'approved' THEN br.request_id END) as approved_requests,
    COALESCE(SUM(CASE WHEN br.status = 'fulfilled' THEN br.units_approved ELSE 0 END), 0) as total_units_received,
    u.name,
    u.email,
    u.city
FROM hospitals h
LEFT JOIN users u ON h.user_id = u.user_id
LEFT JOIN blood_requests br ON h.hospital_id = br.hospital_id
GROUP BY h.hospital_id;
