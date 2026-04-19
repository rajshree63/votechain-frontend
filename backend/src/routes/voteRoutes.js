// ============================================================
// routes/voteRoutes.js
// ============================================================
const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { getVoteStatus, confirmVote, recordVote } = require('../controllers/voteController');
const { protect } = require('../middleware/authMiddleware');
const { requireVerified } = require('../middleware/roleMiddleware');

// GET /api/vote/status — check if current user is eligible to vote
router.get('/status', protect, getVoteStatus);

// POST /api/vote/confirm — record vote after MetaMask transaction
router.post(
  '/confirm',
  protect,
  requireVerified,
  [
    body('txHash')
      .notEmpty().withMessage('Transaction hash is required')
      .matches(/^0x[a-fA-F0-9]{64}$/).withMessage('Invalid transaction hash format'),
    body('candidateId')
      .notEmpty().withMessage('Candidate ID is required')
      .isNumeric().withMessage('Candidate ID must be a number'),
  ],
  confirmVote
);

// POST /api/vote/record — alias used by frontend
router.post(
  '/record',
  protect,
  requireVerified,
  recordVote
);

module.exports = router;
