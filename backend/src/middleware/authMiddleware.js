// ============================================================
// middleware/authMiddleware.js — JWT verification
// Attaches req.user for downstream handlers
// ============================================================
const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Protect routes: verify JWT from Authorization header
 * Expects: Authorization: Bearer <token>
 */
const protect = async (req, res, next) => {
  try {
    // Extract token from header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.',
      });
    }

    const token = authHeader.split(' ')[1];

    // Verify token signature + expiry
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (jwtErr) {
      const msg = jwtErr.name === 'TokenExpiredError'
        ? 'Token expired. Please log in again.'
        : 'Invalid token.';
      return res.status(401).json({ success: false, message: msg });
    }

    // Load user from DB (ensures user still exists and is active)
    const user = await User.findById(decoded.id).select('-password');
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'User account not found or deactivated.',
      });
    }

    // Attach user to request for use in controllers
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Optional auth: attaches req.user if token present, but doesn't block
 * Used for routes that behave differently for authenticated users
 */
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(); // No token — proceed without user
    }
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    next();
  } catch {
    next(); // Invalid token — still proceed
  }
};

module.exports = { protect, optionalAuth };
