// ============================================================
// middleware/errorMiddleware.js — Centralized error handling
// ============================================================

/**
 * 404 handler — for routes that don't match any defined route
 */
const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

/**
 * Global error handler — converts errors to clean JSON responses
 * Express recognizes this as error middleware via the 4-param signature
 */
const errorHandler = (err, req, res, next) => {
  // Default to 500 if no specific code
  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || 'Internal server error';

  // ── Handle specific Mongoose / JWT error types ───────────

  // Mongoose: bad ObjectId format
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  // Mongoose: duplicate key violation (unique index)
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0];
    const value = err.keyValue?.[field];
    message = `${field} '${value}' is already registered.`;
  }

  // Mongoose: validation errors (missing required fields, etc.)
  if (err.name === 'ValidationError') {
    statusCode = 400;
    const errors = Object.values(err.errors).map((e) => e.message);
    message = errors.join('. ');
  }

  // JWT: token expired
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Session expired. Please log in again.';
  }

  // JWT: invalid token
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid authentication token.';
  }

  // Log the full error in development
  if (process.env.NODE_ENV === 'development') {
    console.error(`[ERROR] ${statusCode} — ${message}`);
    console.error(err.stack);
  }

  res.status(statusCode).json({
    success: false,
    message,
    // Only include stack trace in development
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = { notFound, errorHandler };
