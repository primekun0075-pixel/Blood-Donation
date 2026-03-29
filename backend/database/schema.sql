-- Blood Donation Camp Management System Database Schema

-- Create database
CREATE DATABASE IF NOT EXISTS blood_donation_system;
USE blood_donation_system;

-- Users table (common for all roles)
CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('donor', 'hospital', 'admin') NOT NULL,
    phone VARCHAR(20),
    city VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role)
);

-- Donors table
CREATE TABLE donors (
    donor_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNIQUE NOT NULL,
    blood_group ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-') NOT NULL,
    age INT NOT NULL,
    weight DECIMAL(5,2) NOT NULL,
    last_donation_date DATE,
    total_donations INT DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_blood_group (blood_group),
    INDEX idx_last_donation (last_donation_date)
);

-- Hospitals table
CREATE TABLE hospitals (
    hospital_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNIQUE NOT NULL,
    hospital_name VARCHAR(255) NOT NULL,
    address TEXT NOT NULL,
    license_number VARCHAR(100),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_hospital_name (hospital_name)
);

-- Blood camps table
CREATE TABLE blood_camps (
    camp_id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    location VARCHAR(255) NOT NULL,
    city VARCHAR(100) NOT NULL,
    camp_date DATE NOT NULL,
    camp_time TIME NOT NULL,
    organizer VARCHAR(255) NOT NULL,
    capacity INT NOT NULL,
    description TEXT,
    status ENUM('upcoming', 'ongoing', 'completed', 'cancelled') DEFAULT 'upcoming',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_camp_date (camp_date),
    INDEX idx_city (city),
    INDEX idx_status (status)
);

-- Camp registrations table
CREATE TABLE camp_registrations (
    registration_id INT AUTO_INCREMENT PRIMARY KEY,
    donor_id INT NOT NULL,
    camp_id INT NOT NULL,
    registration_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('registered', 'confirmed', 'completed', 'cancelled', 'no_show') DEFAULT 'registered',
    notes TEXT,
    FOREIGN KEY (donor_id) REFERENCES donors(donor_id) ON DELETE CASCADE,
    FOREIGN KEY (camp_id) REFERENCES blood_camps(camp_id) ON DELETE CASCADE,
    UNIQUE KEY unique_registration (donor_id, camp_id),
    INDEX idx_donor_camp (donor_id, camp_id),
    INDEX idx_status (status)
);

-- Donations table
CREATE TABLE donations (
    donation_id INT AUTO_INCREMENT PRIMARY KEY,
    donor_id INT NOT NULL,
    camp_id INT,
    blood_group ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-') NOT NULL,
    donation_date DATE NOT NULL,
    units_collected DECIMAL(4,1) DEFAULT 1.0,
    status ENUM('completed', 'pending', 'failed') DEFAULT 'completed',
    staff_notes TEXT,
    FOREIGN KEY (donor_id) REFERENCES donors(donor_id) ON DELETE CASCADE,
    FOREIGN KEY (camp_id) REFERENCES blood_camps(camp_id) ON DELETE SET NULL,
    INDEX idx_donation_date (donation_date),
    INDEX idx_donor (donor_id),
    INDEX idx_blood_group (blood_group)
);

-- Blood inventory table
CREATE TABLE blood_inventory (
    inventory_id INT AUTO_INCREMENT PRIMARY KEY,
    blood_group ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-') UNIQUE NOT NULL,
    units_available DECIMAL(6,1) DEFAULT 0,
    units_reserved DECIMAL(6,1) DEFAULT 0,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_blood_group (blood_group)
);

-- Blood requests table
CREATE TABLE blood_requests (
    request_id INT AUTO_INCREMENT PRIMARY KEY,
    hospital_id INT NOT NULL,
    blood_group ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-') NOT NULL,
    units_requested DECIMAL(4,1) NOT NULL,
    units_approved DECIMAL(4,1),
    urgency_level ENUM('low', 'medium', 'high', 'critical') DEFAULT 'medium',
    status ENUM('pending', 'approved', 'rejected', 'fulfilled', 'cancelled') DEFAULT 'pending',
    request_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    approval_date TIMESTAMP NULL,
    fulfillment_date TIMESTAMP NULL,
    rejection_reason TEXT,
    patient_info TEXT,
    FOREIGN KEY (hospital_id) REFERENCES hospitals(hospital_id) ON DELETE CASCADE,
    INDEX idx_hospital (hospital_id),
    INDEX idx_status (status),
    INDEX idx_blood_group (blood_group),
    INDEX idx_urgency (urgency_level),
    INDEX idx_request_date (request_date)
);

-- Notifications table
CREATE TABLE notifications (
    notification_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type ENUM('info', 'success', 'warning', 'error', 'reminder') DEFAULT 'info',
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_user_read (user_id, is_read),
    INDEX idx_created_at (created_at)
);

-- Insert default admin user (password: admin123 hashed with bcrypt)
INSERT INTO users (name, email, password, role, phone, city) VALUES 
('System Administrator', 'admin@bloodbank.com', '$2b$10$rOzJqQjQjQjQjQjQjQjQjOzJqQjQjQjQjQjQjQjQjQjQjQjQjQjQjQjQjQjQ', 'admin', '1234567890', 'System');

-- Initialize blood inventory with all blood groups
INSERT INTO blood_inventory (blood_group, units_available) VALUES 
('A+', 50), ('A-', 30), ('B+', 45), ('B-', 25), 
('AB+', 20), ('AB-', 15), ('O+', 60), ('O-', 35);

-- Create indexes for better performance
CREATE INDEX idx_users_role_created ON users(role, created_at);
CREATE INDEX idx_donors_blood_age ON donors(blood_group, age);
CREATE INDEX idx_camps_date_status ON blood_camps(camp_date, status);
CREATE INDEX idx_requests_status_date ON blood_requests(status, request_date);

-- Create view for donor statistics
CREATE VIEW donor_stats AS 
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
CREATE VIEW hospital_stats AS 
SELECT 
    h.hospital_id,
    h.hospital_name,
    h.address,
    COUNT(DISTINCT br.request_id) as total_requests,
    COUNT(DISTINCT CASE WHEN br.status = 'approved' THEN br.request_id END) as approved_requests,
    SUM(CASE WHEN br.status = 'fulfilled' THEN br.units_approved ELSE 0 END) as total_units_received,
    u.name,
    u.email,
    u.city
FROM hospitals h
LEFT JOIN users u ON h.user_id = u.user_id
LEFT JOIN blood_requests br ON h.hospital_id = br.hospital_id
GROUP BY h.hospital_id;
