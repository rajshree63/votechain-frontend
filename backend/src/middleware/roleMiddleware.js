// ============================================================
// middleware/roleMiddleware.js — Role-based access control
// Must be used AFTER protect() middleware
// ============================================================

/**
 * Restrict route to specific roles
 * Usage: router.post('/admin', protect, requireRole('admin'), handler)
 * Usage: router.get('/data', protect, requireRole('admin', 'moderator'), handler)
 */
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${roles.join(' or ')}.`,
      });
    }

    next();
  };
};

/**
 * Shorthand: admin-only routes
 */
const adminOnly = requireRole('admin');

/**
 * Check that user is verified and eligible to vote
 */
const requireVerified = (req, res, next) => {
  if (!req.user.isVerified) {
    return res.status(403).json({
      success: false,
      message: 'Your account is not yet verified. Contact the election administrator.',
    });
  }
  next();
};

/**
 * Prevent already-voted users from voting again
 */
const requireNotVoted = (req, res, next) => {
  if (req.user.hasVoted) {
    return res.status(409).json({
      success: false,
      message: 'You have already cast your vote.',
      hasVoted: true,
    });
  }
  next();
};

module.exports = { requireRole, adminOnly, requireVerified, requireNotVoted };
