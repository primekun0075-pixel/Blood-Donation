const express = require('express');
const router = express.Router();
const { 
  register, 
  login, 
  getProfile,
  registerValidation,
  donorValidation,
  hospitalValidation,
  loginValidation
} = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

// Public routes
router.post('/register', 
  [...registerValidation, ...donorValidation], 
  register
);

router.post('/register/hospital', 
  [...registerValidation, ...hospitalValidation], 
  register
);

router.post('/register/admin',
  [...registerValidation],
  register
);

router.post('/login', 
  loginValidation, 
  login
);

// Protected routes
router.get('/profile', 
  authMiddleware, 
  getProfile
);

module.exports = router;
