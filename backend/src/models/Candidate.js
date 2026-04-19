// ============================================================
// models/Candidate.js — Election candidate schema
// ============================================================
const mongoose = require('mongoose');

const candidateSchema = new mongoose.Schema(
  {
    // On-chain candidate ID (from smart contract)
    contractId: {
      type: Number,
      unique: true,
      sparse: true, // null until added to blockchain
    },

    name: {
      type: String,
      required: [true, 'Candidate name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name must be under 100 characters'],
    },

    // The position they're running for (e.g., President)
    position: {
      type: String,
      required: [true, 'Position is required'],
      trim: true,
    },

    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
    },

    // Optional: candidate's own wallet address
    walletAddress: {
      type: String,
      lowercase: true,
      trim: true,
      default: null,
    },

    // Profile image URL (stored externally, e.g., Cloudinary/S3)
    imageUrl: {
      type: String,
      default: null,
    },

    // Brief description or manifesto
    description: {
      type: String,
      maxlength: [500, 'Description must be under 500 characters'],
      default: '',
    },

    // Cached vote count (synced from blockchain)
    voteCount: {
      type: Number,
      default: 0,
    },

    // Timestamp of last sync from blockchain
    lastSyncedAt: {
      type: Date,
      default: null,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    // Track who added this candidate
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_, ret) => {
        delete ret.__v;
        return ret;
      },
    },
  }
);

candidateSchema.index({ contractId: 1 });
candidateSchema.index({ isActive: 1 });

module.exports = mongoose.model('Candidate', candidateSchema);
