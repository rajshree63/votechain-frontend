// ============================================================
// routes/authRoutes.js
// ============================================================
const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const {
  register,
  login,
  getProfile,
  updateProfile,
  verifyVoter,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// ── Validation rules ─────────────────────────────────────────
const registerValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Name must be 2–100 characters'),

  body('universityId')
    .trim()
    .notEmpty().withMessage('University ID is required')
    .matches(/^[A-Za-z0-9]+$/).withMessage('University ID must be alphanumeric'),

  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Must be a valid email address')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),

  body('department')
    .trim()
    .notEmpty().withMessage('Department is required'),

  body('walletAddress')
    .optional({ nullable: true, checkFalsy: true })
    .matches(/^0x[a-fA-F0-9]{40}$/).withMessage('Invalid Ethereum wallet address format'),
];

const loginValidation = [
  body('universityId')
    .trim()
    .notEmpty().withMessage('University ID is required'),

  body('password')
    .notEmpty().withMessage('Password is required'),
];

// ── Routes ────────────────────────────────────────────────────
router.post('/register', registerValidation, register);
router.post('/login', loginValidation, login);
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.post('/verify-voter', protect, verifyVoter);

module.exports = router;
