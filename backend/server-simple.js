require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again later.'
  }
});
app.use('/api/', limiter);

// CORS configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
  optionsSuccessStatus: 200
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Blood Donation Management API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// API documentation endpoint
app.get('/api', (req, res) => {
  res.json({
    success: true,
    message: 'Blood Donation Management API',
    version: '1.0.0',
    endpoints: {
      auth: {
        'POST /api/auth/register': 'Register as donor',
        'POST /api/auth/register/hospital': 'Register as hospital',
        'POST /api/auth/login': 'Login user',
        'GET /api/auth/profile': 'Get user profile (protected)'
      }
    }
  });
});

// Mock auth endpoints for testing
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  // Mock authentication
  if (email && password) {
    const mockUser = {
      user_id: 1,
      name: email.includes('admin') ? 'Admin User' : email.includes('donor') ? 'Donor User' : 'Hospital User',
      email: email,
      role: email.includes('admin') ? 'admin' : email.includes('donor') ? 'donor' : 'hospital',
      phone: '1234567890',
      city: 'New York'
    };
    
    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token: 'mock-jwt-token',
        user: mockUser
      }
    });
  } else {
    res.status(400).json({
      success: false,
      message: 'Invalid credentials'
    });
  }
});

app.post('/api/auth/register', (req, res) => {
  res.json({
    success: true,
    message: 'Registration successful',
    data: {
      token: 'mock-jwt-token',
      user: {
        user_id: 1,
        name: req.body.name || 'New Donor',
        email: req.body.email,
        role: 'donor',
        phone: req.body.phone,
        city: req.body.city
      }
    }
  });
});

app.post('/api/auth/register/hospital', (req, res) => {
  res.json({
    success: true,
    message: 'Registration successful',
    data: {
      token: 'mock-jwt-token',
      user: {
        user_id: 1,
        name: req.body.name || 'New Hospital',
        email: req.body.email,
        role: 'hospital',
        phone: req.body.phone,
        city: req.body.city
      }
    }
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found'
  });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error('Global error handler:', error);
  res.status(error.status || 500).json({
    success: false,
    message: error.message || 'Internal server error'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 API URL: http://localhost:${PORT}/api`);
  console.log(`🏥 Blood Donation Management System API is ready!`);
});

module.exports = app;
