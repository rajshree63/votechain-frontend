// ============================================================
// models/User.js — Student/Admin user schema
// ============================================================
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    // Basic identity
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name must be under 100 characters'],
    },

    universityId: {
      type: String,
      required: [true, 'University ID is required'],
      unique: true,
      uppercase: true,
      trim: true,
      match: [/^[A-Z0-9]+$/, 'University ID must be alphanumeric'],
    },

    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email format'],
    },

    // Hashed password (never return in queries)
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Excluded from queries by default
    },

    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
    },

    // Ethereum wallet address (checksummed)
    walletAddress: {
      type: String,
      unique: true,
      sparse: true, // allows null/undefined uniqueness
      lowercase: true,
      trim: true,
      match: [/^0x[a-fA-F0-9]{40}$/, 'Invalid Ethereum wallet address'],
    },

    // Role-based access
    role: {
      type: String,
      enum: ['student', 'admin'],
      default: 'student',
    },

    // Eligibility — set by admin or auto-approved
    isVerified: {
      type: Boolean,
      default: true, // Auto-approve for demo; set false for manual verification flow
    },

    // Voting status
    hasVoted: {
      type: Boolean,
      default: false,
    },

    // Store the tx hash when they vote (for audit)
    voteTxHash: {
      type: String,
      default: null,
    },

    votedAt: {
      type: Date,
      default: null,
    },

    // Candidate voted for (off-chain reference)
    votedCandidateId: {
      type: Number,
      default: null,
    },

    // Account management
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true, // adds createdAt, updatedAt
    toJSON: {
      // Strip sensitive fields from JSON output
      transform: (_, ret) => {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// ── Pre-save hook: hash password before storing ──────────────
userSchema.pre('save', async function (next) {
  // Only hash if the password field was modified
  if (!this.isModified('password')) return next();

  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// ── Instance method: compare login password with stored hash ─
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// ── Static: find user by wallet address ─────────────────────
userSchema.statics.findByWallet = function (address) {
  return this.findOne({ walletAddress: address.toLowerCase() });
};

// ── Indexes for performance ──────────────────────────────────
userSchema.index({ universityId: 1 });
userSchema.index({ walletAddress: 1 });
userSchema.index({ email: 1 });

module.exports = mongoose.model('User', userSchema);
