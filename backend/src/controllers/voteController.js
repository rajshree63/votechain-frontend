// ============================================================
// controllers/voteController.js — Voting status and recording
// Note: Actual vote TX is submitted by the frontend via MetaMask
// Backend: validates eligibility + records vote metadata
// ============================================================
const User = require('../models/User');
const Election = require('../models/Election');
const { checkHasVoted, getElectionStatus, verifyTransaction } = require('../services/contract');
const { verifyTransaction: verifyTx } = require('../services/blockchain');

// ============================================================
// GET /api/vote/status  (protected)
// Check if the current user is eligible to vote
// ============================================================
const getVoteStatus = async (req, res, next) => {
  try {
    const user = req.user;

    // Get current election state
    const election = await Election.getCurrent();

    // Check blockchain status if available
    let onChainVoted = false;
    let electionActive = election.status === 'active';

    if (user.walletAddress) {
      try {
        onChainVoted = await checkHasVoted(user.walletAddress);
        const chainActive = await getElectionStatus();
        if (chainActive !== null) electionActive = chainActive;
      } catch (chainErr) {
        console.warn('Blockchain status check failed:', chainErr.message);
        // Fall back to DB state
      }
    }

    // Sync DB if chain says voted but DB doesn't
    if (onChainVoted && !user.hasVoted) {
      await User.findByIdAndUpdate(user._id, { hasVoted: true });
    }

    const hasVoted = user.hasVoted || onChainVoted;

    res.json({
      success: true,
      hasVoted,
      isEligible: user.isVerified && !hasVoted,
      isVerified: user.isVerified,
      electionActive,
      electionStatus: election.status,
      walletAddress: user.walletAddress,
      txHash: user.voteTxHash || null,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// POST /api/vote/confirm  (protected)
// Called after the frontend submits the blockchain transaction
// Backend records the vote metadata in MongoDB
// ============================================================
const confirmVote = async (req, res, next) => {
  try {
    const user = req.user;

    // Prevent double-recording
    if (user.hasVoted) {
      return res.status(409).json({
        success: false,
        message: 'Vote already recorded for this account.',
        hasVoted: true,
        txHash: user.voteTxHash,
      });
    }

    const { candidateId, txHash, voterAddress } = req.body;

    if (!txHash) {
      return res.status(400).json({
        success: false,
        message: 'Transaction hash is required to confirm vote.',
      });
    }

    if (!candidateId) {
      return res.status(400).json({
        success: false,
        message: 'Candidate ID is required.',
      });
    }

    // Verify the wallet address matches user's registered wallet
    if (
      user.walletAddress &&
      voterAddress &&
      user.walletAddress.toLowerCase() !== voterAddress.toLowerCase()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Voter wallet address does not match your registered wallet.',
      });
    }

    // Verify transaction exists on-chain (non-blocking — confirm async)
    let txVerified = false;
    try {
      const txInfo = await verifyTx(txHash);
      txVerified = txInfo.confirmed;

      // Extra check: the transaction sender should match the voter's wallet
      if (txInfo.from && user.walletAddress) {
        if (txInfo.from.toLowerCase() !== user.walletAddress.toLowerCase()) {
          return res.status(403).json({
            success: false,
            message: 'Transaction was not sent from your registered wallet address.',
          });
        }
      }
    } catch (chainErr) {
      console.warn('TX verification warning (proceeding):', chainErr.message);
      // Allow recording even if chain verification fails (tx may be pending)
    }

    // Update user record: mark as voted
    const updatedUser = await User.findByIdAndUpdate(
      user._id,
      {
        hasVoted: true,
        voteTxHash: txHash,
        votedAt: new Date(),
        votedCandidateId: Number(candidateId),
        // Link wallet if not already set
        ...(voterAddress && !user.walletAddress && {
          walletAddress: voterAddress.toLowerCase(),
        }),
      },
      { new: true }
    );

    // Update election vote count
    await Election.findOneAndUpdate(
      {},
      { $inc: { finalVoteCount: 1 } },
      { sort: { createdAt: -1 } }
    );

    res.json({
      success: true,
      message: 'Vote recorded successfully. Thank you for participating!',
      txHash,
      txVerified,
      votedCandidateId: candidateId,
      votedAt: updatedUser.votedAt,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// POST /api/vote/record  (alias for confirmVote — used by frontend)
// ============================================================
const recordVote = confirmVote;

module.exports = { getVoteStatus, confirmVote, recordVote };
