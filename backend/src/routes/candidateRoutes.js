// ============================================================
// routes/candidateRoutes.js
// ============================================================
const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const {
  getCandidates,
  addCandidate,
  getCandidateById,
  deleteCandidate,
} = require('../controllers/candidateController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/roleMiddleware');

const addCandidateValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Candidate name is required')
    .isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),

  body('position')
    .trim()
    .notEmpty().withMessage('Position is required'),

  body('department')
    .trim()
    .notEmpty().withMessage('Department is required'),

  body('walletAddress')
    .optional({ nullable: true, checkFalsy: true })
    .matches(/^0x[a-fA-F0-9]{40}$/).withMessage('Invalid wallet address'),

  body('imageUrl')
    .optional({ nullable: true, checkFalsy: true })
    .isURL().withMessage('Image URL must be a valid URL'),
];

// Public: anyone can view candidates
router.get('/', getCandidates);
router.get('/:id', getCandidateById);

// Protected admin routes
router.post('/', protect, adminOnly, addCandidateValidation, addCandidate);
router.delete('/:id', protect, adminOnly, deleteCandidate);

module.exports = router;
