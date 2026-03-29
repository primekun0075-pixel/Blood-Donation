require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const { testConnection, initDatabase } = require('./models/db');

// Import routes
const authRoutes = require('./routes/authRoutes');
const donorRoutes = require('./routes/donorRoutes');
const hospitalRoutes = require('./routes/hospitalRoutes');
const adminRoutes = require('./routes/adminRoutes');
const campRoutes = require('./routes/campRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');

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

// More strict rate limiting for auth routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'development' ? 100 : 5, // 100 requests in dev, 5 in prod
  message: {
    success: false,
    message: 'Too many authentication attempts, please try again later.'
  }
});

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

// API routes
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/donor', donorRoutes);
app.use('/api/hospital', hospitalRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/camps', campRoutes);
app.use('/api/inventory', inventoryRoutes);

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
      },
      donor: {
        'GET /api/donor/dashboard': 'Get donor dashboard',
        'GET /api/donor/camps': 'Get available camps',
        'POST /api/donor/camps/register': 'Register for camp',
        'GET /api/donor/donations': 'Get donation history',
        'PUT /api/donor/profile': 'Update profile'
      },
      hospital: {
        'GET /api/hospital/dashboard': 'Get hospital dashboard',
        'GET /api/hospital/inventory': 'Get blood inventory',
        'POST /api/hospital/requests': 'Create blood request',
        'GET /api/hospital/requests': 'Get request history',
        'GET /api/hospital/requests/:id': 'Get request details',
        'PUT /api/hospital/requests/:id/cancel': 'Cancel request'
      },
      admin: {
        'GET /api/admin/dashboard': 'Get admin dashboard with analytics',
        'GET /api/admin/donors': 'Get all donors',
        'GET /api/admin/hospitals': 'Get all hospitals',
        'GET /api/admin/camps': 'Get all camps',
        'POST /api/admin/camps': 'Create new camp',
        'GET /api/admin/requests': 'Get all blood requests',
        'PUT /api/admin/requests/:id/approve': 'Approve blood request',
        'PUT /api/admin/requests/:id/reject': 'Reject blood request',
        'PUT /api/admin/inventory': 'Update blood inventory'
      },
      camps: {
        'GET /api/camps': 'Get all camps (public)',
        'GET /api/camps/stats': 'Get camp statistics',
        'GET /api/camps/:id': 'Get camp details (protected)',
        'PUT /api/camps/:id/status': 'Update camp status (protected)'
      },
      inventory: {
        'GET /api/inventory': 'Get blood inventory (public)',
        'GET /api/inventory/alerts': 'Get inventory alerts',
        'GET /api/inventory/history': 'Get inventory history (protected)',
        'PUT /api/inventory': 'Update inventory (admin only)',
        'POST /api/inventory/donations': 'Record donation (admin only)',
        'PUT /api/inventory/requests/:id/fulfill': 'Fulfill request (admin only)'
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

  // Handle specific error types
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      errors: error.errors
    });
  }

  if (error.name === 'UnauthorizedError') {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized access'
    });
  }

  if (error.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      success: false,
      message: 'Duplicate entry'
    });
  }

  // Default error response
  res.status(error.status || 500).json({
    success: false,
    message: error.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
  });
});

// Start server
const startServer = async () => {
  try {
    // Test database connection
    await testConnection();

    // Initialize database schema if needed
    await initDatabase();

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🔗 API URL: http://localhost:${PORT}/api`);
      console.log(`🏥 Blood Donation Management System API is ready!`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  process.exit(0);
});

startServer();

module.exports = app;
