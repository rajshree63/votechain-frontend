// ============================================================
// controllers/candidateController.js — Candidate CRUD
// ============================================================
const { validationResult } = require('express-validator');
const Candidate = require('../models/Candidate');
const { getCandidates: getCandidatesOnChain, addCandidateOnChain } = require('../services/contract');

// ============================================================
// GET /api/candidates
// Returns candidates — tries blockchain first, falls back to DB
// ============================================================
const getCandidates = async (req, res, next) => {
  try {
    // Attempt to get fresh data from blockchain
    let blockchainCandidates = null;
    try {
      blockchainCandidates = await getCandidatesOnChain();
    } catch (err) {
      console.warn('Blockchain getCandidates failed, using DB:', err.message);
    }

    if (blockchainCandidates && blockchainCandidates.length > 0) {
      // Merge blockchain vote counts with DB metadata (image, description)
      const dbCandidates = await Candidate.find({ isActive: true }).lean();
      const dbMap = {};
      dbCandidates.forEach((c) => {
        if (c.contractId) dbMap[c.contractId] = c;
      });

      const merged = blockchainCandidates.map((c) => ({
        ...c,
        _id: dbMap[c.id]?._id || null,
        imageUrl: dbMap[c.id]?.imageUrl || null,
        description: dbMap[c.id]?.description || '',
        source: 'blockchain',
      }));

      return res.json({
        success: true,
        count: merged.length,
        candidates: merged,
      });
    }

    // Fallback to MongoDB
    const candidates = await Candidate.find({ isActive: true })
      .sort({ contractId: 1 })
      .lean();

    res.json({
      success: true,
      count: candidates.length,
      candidates: candidates.map((c) => ({
        id: c.contractId,
        name: c.name,
        department: c.department,
        position: c.position,
        voteCount: c.voteCount,
        imageUrl: c.imageUrl,
        description: c.description,
        source: 'database',
      })),
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// POST /api/candidates  (admin only)
// Add a candidate to DB and optionally to the blockchain
// ============================================================
const addCandidate = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
      });
    }

    const { name, position, department, walletAddress, imageUrl, description } = req.body;

    // Check for duplicate name in same position
    const existing = await Candidate.findOne({
      name: { $regex: new RegExp(`^${name}$`, 'i') },
      position,
    });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: `Candidate '${name}' already exists for position '${position}'.`,
      });
    }

    let contractId = null;
    let txHash = null;

    // Attempt to add on-chain if admin signer is available
    try {
      const receipt = await addCandidateOnChain(name, department, position);
      txHash = receipt.hash || receipt.transactionHash;
      // Extract candidateId from event (CandidateAdded)
      // For simplicity, count existing candidates
      const onChainList = await getCandidatesOnChain();
      contractId = onChainList?.length || null;
    } catch (chainErr) {
      console.warn('Blockchain addCandidate failed (DB-only):', chainErr.message);
    }

    // Save to MongoDB
    const candidate = await Candidate.create({
      name: name.trim(),
      position: position.trim(),
      department: department.trim(),
      walletAddress: walletAddress?.toLowerCase(),
      imageUrl: imageUrl || null,
      description: description || '',
      contractId,
      addedBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: `Candidate '${name}' added successfully.`,
      candidate: {
        id: contractId,
        _id: candidate._id,
        name: candidate.name,
        position: candidate.position,
        department: candidate.department,
        imageUrl: candidate.imageUrl,
        txHash,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// GET /api/candidates/:id  — get single candidate
// ============================================================
const getCandidateById = async (req, res, next) => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate) {
      return res.status(404).json({ success: false, message: 'Candidate not found.' });
    }
    res.json({ success: true, candidate });
  } catch (error) {
    next(error);
  }
};

// ============================================================
// DELETE /api/candidates/:id  (admin only)
// Soft-delete: sets isActive = false
// ============================================================
const deleteCandidate = async (req, res, next) => {
  try {
    const candidate = await Candidate.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    if (!candidate) {
      return res.status(404).json({ success: false, message: 'Candidate not found.' });
    }
    res.json({ success: true, message: `Candidate '${candidate.name}' removed.` });
  } catch (error) {
    next(error);
  }
};

module.exports = { getCandidates, addCandidate, getCandidateById, deleteCandidate };
