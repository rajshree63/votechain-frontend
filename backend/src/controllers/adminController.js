// ============================================================
// controllers/adminController.js — Admin panel operations
// Election control, stats, voter management
// ============================================================
const User = require('../models/User');
const Candidate = require('../models/Candidate');
const Election = require('../models/Election');
const {
  startElectionOnChain,
  endElectionOnChain,
  getResults,
  getElectionStatus,
} = require('../services/contract');
const { checkConnection } = require('../services/blockchain');

// ============================================================
// GET /api/admin/stats
// Dashboard statistics
// ============================================================
const getStats = async (req, res, next) => {
  try {
    // Parallel DB queries
    const [totalVoters, votedCount, candidates, election] = await Promise.all([
      User.countDocuments({ role: 'student', isActive: true }),
      User.countDocuments({ hasVoted: true }),
      Candidate.countDocuments({ isActive: true }),
      Election.getCurrent(),
    ]);

    // Try to get live vote count from blockchain
    let blockchainVotes = null;
    let electionActive = election.status === 'active';
    try {
      const results = await getResults();
      if (results) {
        blockchainVotes = results.totalVotes;
        electionActive = results.electionActive;
      }
    } catch (err) {
      console.warn('Blockchain stats fetch failed:', err.message);
    }

    const turnoutPct = totalVoters > 0
      ? Math.round((votedCount / totalVoters) * 100) : 0;

    res.json({
      success: true,
      stats: {
        totalVoters,
        totalVoted: blockchainVotes ?? votedCount,
        candidates,
        turnoutPercentage: turnoutPct,
        electionStatus: election.status,
        electionActive,
        electionTitle: election.title,
        startedAt: election.startedAt,
        endedAt: election.endedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET /api/admin/voters
// Full voter list with vote status
// ============================================================
const getVoters = async (req, res, next) => {
  try {
    const { page = 1, limit = 50, hasVoted, department } = req.query;

    const filter = { role: 'student', isActive: true };
    if (hasVoted !== undefined) filter.hasVoted = hasVoted === 'true';
    if (department) filter.department = { $regex: department, $options: 'i' };

    const [voters, total] = await Promise.all([
      User.find(filter)
        .select('name universityId email department walletAddress hasVoted votedAt isVerified createdAt')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit)),
      User.countDocuments(filter),
    ]);

    res.json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      voters,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// POST /api/admin/start-election
// Start the election: update DB + optionally trigger blockchain
// ============================================================
const startElection = async (req, res, next) => {
  try {
    const election = await Election.getCurrent();

    if (election.status === 'active') {
      return res.status(409).json({
        success: false,
        message: 'Election is already active.',
      });
    }

    if (election.status === 'ended') {
      return res.status(409).json({
        success: false,
        message: 'Election has already ended. Create a new election to start fresh.',
      });
    }

    // Check there are candidates
    const candidateCount = await Candidate.countDocuments({ isActive: true });
    if (candidateCount === 0) {
      return res.status(400).json({
        success: false,
        message: 'Add at least one candidate before starting the election.',
      });
    }

    let txHash = null;

    // Try blockchain start (if admin signer available)
    try {
      const receipt = await startElectionOnChain();
      txHash = receipt.hash || receipt.transactionHash;
    } catch (chainErr) {
      console.warn('Blockchain startElection failed (DB-only mode):', chainErr.message);
    }

    // Update election record
    await Election.findByIdAndUpdate(election._id, {
      status: 'active',
      startedAt: new Date(),
      startTxHash: txHash,
      createdBy: req.user._id,
    });

    res.json({
      success: true,
      message: 'Election started successfully.',
      startedAt: new Date(),
      txHash,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// POST /api/admin/stop-election
// ============================================================
const stopElection = async (req, res, next) => {
  try {
    const election = await Election.getCurrent();

    if (election.status !== 'active') {
      return res.status(409).json({
        success: false,
        message: 'No active election to stop.',
      });
    }

    let txHash = null;

    // Try blockchain end
    try {
      const receipt = await endElectionOnChain();
      txHash = receipt.hash || receipt.transactionHash;
    } catch (chainErr) {
      console.warn('Blockchain endElection failed (DB-only mode):', chainErr.message);
    }

    // Get final results for caching
    let winnerData = {};
    try {
      const results = await getResults();
      if (results?.winner) {
        winnerData = {
          'winner.name': results.winner.winnerName,
          'winner.votes': results.winner.winnerVotes,
        };
      }
    } catch { /* non-critical */ }

    const finalVoteCount = await User.countDocuments({ hasVoted: true });

    await Election.findByIdAndUpdate(election._id, {
      status: 'ended',
      endedAt: new Date(),
      endTxHash: txHash,
      finalVoteCount,
      ...winnerData,
    });

    res.json({
      success: true,
      message: 'Election ended. Results are now final.',
      endedAt: new Date(),
      txHash,
      finalVoteCount,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// POST /api/admin/election-status  (used by frontend)
// Simple status update (active / ended / pending)
// ============================================================
const updateElectionStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['active', 'ended', 'pending'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value.' });
    }

    if (status === 'active') return startElection(req, res, next);
    if (status === 'ended') return stopElection(req, res, next);

    // pending reset
    const election = await Election.getCurrent();
    await Election.findByIdAndUpdate(election._id, { status: 'pending' });
    res.json({ success: true, message: 'Election reset to pending.' });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// PUT /api/admin/voters/:id/verify
// Manually verify a voter
// ============================================================
const verifyVoter = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isVerified: true },
      { new: true }
    ).select('name universityId isVerified');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    res.json({
      success: true,
      message: `${user.name} (${user.universityId}) verified successfully.`,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET /api/admin/blockchain-status
// Check blockchain connectivity
// ============================================================
const getBlockchainStatus = async (req, res, next) => {
  try {
    const status = await checkConnection();
    res.json({ success: true, blockchain: status });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStats,
  getVoters,
  startElection,
  stopElection,
  updateElectionStatus,
  verifyVoter,
  getBlockchainStatus,
};
