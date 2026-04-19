// ============================================================
// models/Election.js — Election state and configuration
// Only one active election at a time (singleton-like)
// ============================================================
const mongoose = require('mongoose');

const electionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Election title is required'],
      default: 'University Student Council Election',
      trim: true,
    },

    description: {
      type: String,
      default: '',
    },

    // Status lifecycle: pending → active → ended
    status: {
      type: String,
      enum: ['pending', 'active', 'ended'],
      default: 'pending',
    },

    startedAt: {
      type: Date,
      default: null,
    },

    endedAt: {
      type: Date,
      default: null,
    },

    // Blockchain transaction hashes for start/end events
    startTxHash: {
      type: String,
      default: null,
    },

    endTxHash: {
      type: String,
      default: null,
    },

    // Admin who controlled the election
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },

    // Cached winner info (populated after election ends)
    winner: {
      name: { type: String, default: null },
      candidateId: { type: Number, default: null },
      votes: { type: Number, default: null },
    },

    // Total votes at time of ending (audit trail)
    finalVoteCount: {
      type: Number,
      default: 0,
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

// ── Static: get or create the current election ───────────────
electionSchema.statics.getCurrent = async function () {
  // Find the most recent election
  let election = await this.findOne().sort({ createdAt: -1 });
  if (!election) {
    // Auto-create a default election record
    election = await this.create({ title: 'University Student Council Election' });
  }
  return election;
};

module.exports = mongoose.model('Election', electionSchema);
