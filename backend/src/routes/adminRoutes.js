// ============================================================
// routes/adminRoutes.js — Admin-only endpoints
// All routes require protect + adminOnly middleware
// ============================================================
const express = require('express');
const router = express.Router();
const {
  getStats,
  getVoters,
  startElection,
  stopElection,
  updateElectionStatus,
  verifyVoter,
  getBlockchainStatus,
} = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/roleMiddleware');

// Apply protect + adminOnly to ALL routes in this file
router.use(protect, adminOnly);

router.get('/stats', getStats);
router.get('/voters', getVoters);
router.post('/start-election', startElection);
router.post('/stop-election', stopElection);
router.post('/election-status', updateElectionStatus);
router.put('/voters/:id/verify', verifyVoter);
router.get('/blockchain-status', getBlockchainStatus);

module.exports = router;
