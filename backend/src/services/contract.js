// ============================================================
// services/contract.js — Smart contract interaction layer
// All ethers.js calls to the Voting contract live here
// ============================================================
const { ethers } = require('ethers');
const { getProvider, getAdminSigner } = require('./blockchain');

// ── Contract ABI (matching Voting.sol) ───────────────────────
const VOTING_ABI = [
  // Read functions
  {
    "inputs": [],
    "name": "getCandidates",
    "outputs": [{
      "components": [
        { "internalType": "uint256", "name": "id", "type": "uint256" },
        { "internalType": "string", "name": "name", "type": "string" },
        { "internalType": "string", "name": "department", "type": "string" },
        { "internalType": "string", "name": "position", "type": "string" },
        { "internalType": "uint256", "name": "voteCount", "type": "uint256" }
      ],
      "internalType": "struct Voting.Candidate[]",
      "name": "",
      "type": "tuple[]"
    }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "address", "name": "_voter", "type": "address" }],
    "name": "hasVoted",
    "outputs": [{ "internalType": "bool", "name": "", "type": "bool" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "electionActive",
    "outputs": [{ "internalType": "bool", "name": "", "type": "bool" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "totalVotes",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "admin",
    "outputs": [{ "internalType": "address", "name": "", "type": "address" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getWinner",
    "outputs": [
      { "internalType": "string", "name": "winnerName", "type": "string" },
      { "internalType": "uint256", "name": "winnerVotes", "type": "uint256" }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  // Write functions (admin)
  {
    "inputs": [
      { "internalType": "string", "name": "_name", "type": "string" },
      { "internalType": "string", "name": "_department", "type": "string" },
      { "internalType": "string", "name": "_position", "type": "string" }
    ],
    "name": "addCandidate",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "startElection",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "endElection",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "uint256", "name": "_candidateId", "type": "uint256" }],
    "name": "castVote",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  }
];

const getContractAddress = () => {
  const addr = process.env.CONTRACT_ADDRESS;
  if (!addr || addr === '0x0000000000000000000000000000000000000000') {
    return null;
  }
  return addr;
};

/**
 * Get a read-only contract instance
 */
const getReadContract = () => {
  const provider = getProvider();
  const address = getContractAddress();
  if (!provider || !address) return null;
  return new ethers.Contract(address, VOTING_ABI, provider);
};

/**
 * Get a writeable contract instance using admin signer
 */
const getWriteContract = () => {
  const signer = getAdminSigner();
  const address = getContractAddress();
  if (!signer || !address) return null;
  return new ethers.Contract(address, VOTING_ABI, signer);
};

// ── Read Functions ───────────────────────────────────────────

/**
 * Fetch all candidates from the blockchain
 */
const getCandidates = async () => {
  const contract = getReadContract();
  if (!contract) return null;

  const raw = await contract.getCandidates();
  return raw.map((c) => ({
    id: Number(c.id),
    name: c.name,
    department: c.department,
    position: c.position,
    voteCount: Number(c.voteCount),
  }));
};

/**
 * Check if a wallet address has voted on-chain
 */
const checkHasVoted = async (address) => {
  const contract = getReadContract();
  if (!contract) return false;
  return contract.hasVoted(address);
};

/**
 * Get election active status from chain
 */
const getElectionStatus = async () => {
  const contract = getReadContract();
  if (!contract) return null;
  return contract.electionActive();
};

/**
 * Get total vote count from chain
 */
const getTotalVotes = async () => {
  const contract = getReadContract();
  if (!contract) return 0;
  const total = await contract.totalVotes();
  return Number(total);
};

/**
 * Get the winner (only after election ends)
 */
const getWinner = async () => {
  const contract = getReadContract();
  if (!contract) return null;
  const [winnerName, winnerVotes] = await contract.getWinner();
  return { winnerName, winnerVotes: Number(winnerVotes) };
};

/**
 * Fetch full results: candidates + winner (if ended)
 */
const getResults = async () => {
  const contract = getReadContract();
  if (!contract) return null;

  const [candidates, active, total] = await Promise.all([
    getCandidates(),
    getElectionStatus(),
    getTotalVotes(),
  ]);

  let winner = null;
  if (!active && total > 0) {
    try {
      winner = await getWinner();
    } catch { /* election may not have started */ }
  }

  return {
    candidates: candidates?.sort((a, b) => b.voteCount - a.voteCount) || [],
    electionActive: active,
    totalVotes: total,
    winner,
  };
};

// ── Admin Write Functions ─────────────────────────────────────

/**
 * Start election via admin signer (backend-initiated)
 */
const startElectionOnChain = async () => {
  const contract = getWriteContract();
  if (!contract) throw new Error('Contract or signer not available');
  const tx = await contract.startElection();
  return tx.wait(1);
};

/**
 * End election via admin signer
 */
const endElectionOnChain = async () => {
  const contract = getWriteContract();
  if (!contract) throw new Error('Contract or signer not available');
  const tx = await contract.endElection();
  return tx.wait(1);
};

/**
 * Add a candidate on-chain via admin signer
 */
const addCandidateOnChain = async (name, department, position) => {
  const contract = getWriteContract();
  if (!contract) throw new Error('Contract or signer not available');
  const tx = await contract.addCandidate(name, department, position);
  return tx.wait(1);
};

module.exports = {
  getCandidates,
  checkHasVoted,
  getElectionStatus,
  getTotalVotes,
  getWinner,
  getResults,
  startElectionOnChain,
  endElectionOnChain,
  addCandidateOnChain,
  getReadContract,
  VOTING_ABI,
};
