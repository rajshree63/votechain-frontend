// ============================================================
// controllers/authController.js — Registration, Login, Profile
// ============================================================
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User = require('../models/User');

// ── Helper: sign a JWT token ─────────────────────────────────
const signToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// ── Helper: build user response payload ─────────────────────
const buildUserResponse = (user) => ({
  _id: user._id,
  name: user.name,
  universityId: user.universityId,
  email: user.email,
  department: user.department,
  walletAddress: user.walletAddress,
  role: user.role,
  isVerified: user.isVerified,
  hasVoted: user.hasVoted,
  createdAt: user.createdAt,
});

// ============================================================
// POST /api/auth/register
// ============================================================
const register = async (req, res, next) => {
  try {
    // Validate incoming fields
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
      });
    }

    const { name, universityId, email, password, walletAddress, department } = req.body;

    // Check for existing user (multiple fields)
    const existingUser = await User.findOne({
      $or: [
        { universityId: universityId.toUpperCase() },
        { email: email.toLowerCase() },
        ...(walletAddress ? [{ walletAddress: walletAddress.toLowerCase() }] : []),
      ],
    });

    if (existingUser) {
      // Give a specific error message
      let conflict = 'An account already exists with this information.';
      if (existingUser.universityId === universityId.toUpperCase()) {
        conflict = `University ID '${universityId}' is already registered.`;
      } else if (existingUser.email === email.toLowerCase()) {
        conflict = `Email '${email}' is already registered.`;
      } else if (walletAddress && existingUser.walletAddress === walletAddress.toLowerCase()) {
        conflict = 'This wallet address is already linked to another account.';
      }
      return res.status(409).json({ success: false, message: conflict });
    }

    // Create user — password hashed by pre-save hook in User model
    const user = await User.create({
      name: name.trim(),
      universityId: universityId.trim().toUpperCase(),
      email: email.trim().toLowerCase(),
      password,
      walletAddress: walletAddress ? walletAddress.trim().toLowerCase() : undefined,
      department: department.trim(),
    });

    // Auto-generate token on registration for seamless UX
    const token = signToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Registration successful! You can now vote.',
      token,
      user: buildUserResponse(user),
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// POST /api/auth/login
// ============================================================
const login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
      });
    }

    const { universityId, password } = req.body;

    // Explicitly include password since it's excluded by default (select: false)
    const user = await User.findOne({
      universityId: universityId.toUpperCase(),
    }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid University ID or password.',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'This account has been deactivated. Contact the administrator.',
      });
    }

    // Compare password using bcrypt
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid University ID or password.',
      });
    }

    const token = signToken(user._id);

    res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: buildUserResponse(user),
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET /api/auth/profile  (protected)
// ============================================================
const getProfile = async (req, res, next) => {
  try {
    // req.user is already loaded by protect middleware
    res.json({
      success: true,
      user: buildUserResponse(req.user),
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// PUT /api/auth/profile  (protected) — update wallet / name
// ============================================================
const updateProfile = async (req, res, next) => {
  try {
    const { name, walletAddress, department } = req.body;
    const updates = {};

    if (name) updates.name = name.trim();
    if (department) updates.department = department.trim();
    if (walletAddress) {
      // Check wallet not already in use by another account
      const existing = await User.findOne({
        walletAddress: walletAddress.toLowerCase(),
        _id: { $ne: req.user._id },
      });
      if (existing) {
        return res.status(409).json({
          success: false,
          message: 'This wallet address is already linked to another account.',
        });
      }
      updates.walletAddress = walletAddress.toLowerCase();
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    res.json({
      success: true,
      message: 'Profile updated.',
      user: buildUserResponse(user),
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// POST /api/auth/verify-voter  (protected)
// Frontend calls this before showing the vote button
// ============================================================
const verifyVoter = async (req, res, next) => {
  try {
    const user = req.user;
    const { walletAddress } = req.body;

    const result = {
      isEligible: false,
      hasVoted: user.hasVoted,
      isVerified: user.isVerified,
      walletLinked: Boolean(user.walletAddress),
      reason: null,
    };

    if (!user.isVerified) {
      result.reason = 'Your account is not verified yet.';
    } else if (user.hasVoted) {
      result.reason = 'You have already voted.';
      result.txHash = user.voteTxHash;
    } else if (!user.walletAddress && !walletAddress) {
      result.reason = 'No wallet address linked to your account.';
    } else {
      result.isEligible = true;
    }

    // Update wallet if provided and not yet set
    if (walletAddress && !user.walletAddress) {
      await User.findByIdAndUpdate(user._id, {
        walletAddress: walletAddress.toLowerCase(),
      });
      result.walletLinked = true;
    }

    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getProfile, updateProfile, verifyVoter };
