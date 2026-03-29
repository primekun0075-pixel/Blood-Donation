const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const { db } = require('../models/db');

// Execute query with error handling
const query = async (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) {
        console.error('Database query error:', err.message);
        reject(err);
      } else {
        resolve(rows);
      }
    });
  });
};

// Execute transaction
const transaction = async (callback) => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {    
      db.run('BEGIN TRANSACTION');
      
      const connection = {
        query: async (sql, params) => {
          return new Promise((res, rej) => {
            db.all(sql, params, (err, rows) => {
              if (err) rej(err);
              else res(rows);
            });
          });
        },
        execute: async (sql, params) => {
          return new Promise((res, rej) => {
            db.run(sql, params, function(err) {
              if (err) rej(err);
              else res({ lastID: this.lastID, changes: this.changes });
            });
          });
        }
      };
      
      callback(connection)
        .then((result) => {
          db.run('COMMIT', (err) => {
            if (err) {
              db.run('ROLLBACK');
              reject(err);
            } else {
              resolve(result);
            }
          });
        })
        .catch((err) => {
          db.run('ROLLBACK');
          reject(err);
        });
    });
  });
};

// Validation rules
const registerValidation = [
  body('name').trim().isLength({ min: 2, max: 255 }).withMessage('Name must be 2-255 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('phone').optional().isMobilePhone().withMessage('Valid phone number required'),
  body('state').optional().trim().isLength({ min: 2, max: 100 }).withMessage('State must be 2-100 characters'),
  body('city').optional().trim().isLength({ min: 2, max: 100 }).withMessage('City must be 2-100 characters'),
  body('role').isIn(['donor', 'hospital', 'admin']).withMessage('Role must be donor, hospital, or admin'),
  body('admin_code')
    .if(body('role').equals('admin'))
    .notEmpty().withMessage('Admin invite code is required')
    .bail()
    .custom((value) => {
      const validCode = process.env.ADMIN_INVITE_CODE || 'ADMIN-SECRET-2026'
      if (value !== validCode) {
        throw new Error('Invalid admin invite code')
      }
      return true
    })
];

const donorValidation = [
  body('blood_group').isIn(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']).withMessage('Valid blood group required'),
  body('age').isInt({ min: 18, max: 60 }).withMessage('Age must be between 18 and 60'),
  body('weight').isFloat({ min: 50 }).withMessage('Weight must be at least 50kg')
];

const hospitalValidation = [
  body('hospital_name').trim().isLength({ min: 2, max: 255 }).withMessage('Hospital name required'),
  body('address').trim().isLength({ min: 10, max: 500 }).withMessage('Address required'),
  body('license_number').optional().trim().isLength({ max: 100 }).withMessage('License number too long')
];

const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password required')
];

// Register new user
const register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { name, email, password, phone, state, city, role, ...roleSpecificData } = req.body;

    // Check if user already exists
    const existingUsers = await query('SELECT user_id FROM users WHERE email = ?', [email]);
    if (existingUsers.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered'
      });
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Use transaction for user creation
    const result = await transaction(async (connection) => {
      // Insert user
      const userResult = await connection.execute(
        'INSERT INTO users (name, email, password, role, phone, state, city) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [name, email, hashedPassword, role, phone || null, state || null, city]
      );

      const userId = userResult.lastID;

      // Insert role-specific data
      if (role === 'donor') {
        await connection.execute(
          'INSERT INTO donors (user_id, blood_group, age, weight) VALUES (?, ?, ?, ?)',
          [userId, roleSpecificData.blood_group, roleSpecificData.age, roleSpecificData.weight]
        );
      } else if (role === 'hospital') {
        await connection.execute(
          'INSERT INTO hospitals (user_id, hospital_name, address, license_number) VALUES (?, ?, ?, ?)',
          [userId, roleSpecificData.hospital_name, roleSpecificData.address, roleSpecificData.license_number || null]
        );
      }

      return userId;
    });

    // Create JWT token
    const token = jwt.sign(
      { userId: result },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: {
        token,
        user: {
          user_id: result,
          name,
          email,
          role,
          phone,
          city
        }
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed'
    });
  }
};

// Login user
const login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { email, password } = req.body;

    // Find user
    const users = await query(
      'SELECT user_id, name, email, password, role, phone, city FROM users WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    const user = users[0];

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Create JWT token
    const token = jwt.sign(
      { userId: user.user_id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: userWithoutPassword
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed'
    });
  }
};

// Get current user profile
const getProfile = async (req, res) => {
  try {
    const userId = req.user.user_id;
    const role = req.user.role;

    let profileData = { ...req.user };

    // Get role-specific data
    if (role === 'donor') {
      const donors = await query(
        'SELECT blood_group, age, weight, last_donation_date, total_donations FROM donors WHERE user_id = ?',
        [userId]
      );
      if (donors.length > 0) {
        profileData = { ...profileData, ...donors[0] };
      }
    } else if (role === 'hospital') {
      const hospitals = await query(
        'SELECT hospital_name, address, license_number FROM hospitals WHERE user_id = ?',
        [userId]
      );
      if (hospitals.length > 0) {
        profileData = { ...profileData, ...hospitals[0] };
      }
    }

    res.json({
      success: true,
      data: profileData
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get profile'
    });
  }
};

module.exports = {
  register,
  login,
  getProfile,
  registerValidation,
  donorValidation,
  hospitalValidation,
  loginValidation
};
