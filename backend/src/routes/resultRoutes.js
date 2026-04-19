// ============================================================
// routes/resultRoutes.js — Public results endpoint
// ============================================================
const express = require('express');
const router = express.Router();
const { getResults } = require('../services/contract');
const Election = require('../models/Election');
const Candidate = require('../models/Candidate');
const User = require('../models/User');

// Simple in-memory cache (5-second TTL for live updates)
let cache = { data: null, fetchedAt: 0 };
const CACHE_TTL_MS = 5000;

// GET /api/results — public endpoint, no auth required
router.get('/', async (req, res, next) => {
  try {
    const now = Date.now();
    const forceRefresh = req.query.refresh === 'true';

    // Return cached result if fresh
    if (!forceRefresh && cache.data && now - cache.fetchedAt < CACHE_TTL_MS) {
      return res.json({ success: true, cached: true, ...cache.data });
    }

    // Try blockchain first
    let results = null;
    try {
      results = await getResults();
    } catch (chainErr) {
      console.warn('Blockchain getResults failed, using DB:', chainErr.message);
    }

    // Fallback: build results from MongoDB
    if (!results || results.candidates.length === 0) {
      const [election, candidates, votedCount] = await Promise.all([
        Election.getCurrent(),
        Candidate.find({ isActive: true }).sort({ voteCount: -1 }).lean(),
        User.countDocuments({ hasVoted: true }),
      ]);

      results = {
        candidates: candidates.map((c) => ({
          id: c.contractId,
          name: c.name,
          department: c.department,
          position: c.position,
          voteCount: c.voteCount,
          imageUrl: c.imageUrl,
        })),
        electionActive: election.status === 'active',
        totalVotes: votedCount,
        winner: election.winner?.name
          ? { winnerName: election.winner.name, winnerVotes: election.winner.votes }
          : null,
      };
    }

    // Update cache
    cache = { data: results, fetchedAt: now };

    res.json({ success: true, cached: false, ...results });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
