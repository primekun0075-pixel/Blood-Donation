const roleMiddleware = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Authentication required.' 
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied. Insufficient permissions.' 
      });
    }

    next();
  };
};

// Role-specific middleware
const adminOnly = roleMiddleware(['admin']);
const donorOnly = roleMiddleware(['donor']);
const hospitalOnly = roleMiddleware(['hospital']);
const donorOrHospital = roleMiddleware(['donor', 'hospital']);
const donorOrAdmin = roleMiddleware(['donor', 'admin']);
const hospitalOrAdmin = roleMiddleware(['hospital', 'admin']);

module.exports = {
  roleMiddleware,
  adminOnly,
  donorOnly,
  hospitalOnly,
  donorOrHospital,
  donorOrAdmin,
  hospitalOrAdmin
};
