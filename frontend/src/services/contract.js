// ============================================================
// contract.js — Ethereum smart contract interaction layer
// Uses ethers.js v6 to connect to the deployed Voting contract
// ============================================================
import { ethers } from 'ethers';
import VotingABI from '../abi/VotingABI';

// ⚠️ UPDATE THIS with your deployed contract address on testnet
export const CONTRACT_ADDRESS = '0x0000000000000000000000000000000000000000';

// Supported network: Sepolia testnet (chainId 11155111)
export const SUPPORTED_CHAIN_ID = '0xaa36a7'; // Sepolia

/**
 * Returns a read-only contract instance using the user's provider
 */
export const getContractRead = (provider) => {
  return new ethers.Contract(CONTRACT_ADDRESS, VotingABI, provider);
};

/**
 * Returns a writable contract instance using the connected signer (MetaMask)
 */
export const getContractWrite = (signer) => {
  return new ethers.Contract(CONTRACT_ADDRESS, VotingABI, signer);
};

/**
 * Fetch all candidates from the blockchain
 * @param {ethers.BrowserProvider} provider
 */
export const getCandidates = async (provider) => {
  try {
    const contract = getContractRead(provider);
    const raw = await contract.getCandidates();
    // Normalize BigInt fields to numbers for React state
    return raw.map((c) => ({
      id: Number(c.id),
      name: c.name,
      department: c.department,
      position: c.position,
      voteCount: Number(c.voteCount),
    }));
  } catch (err) {
    console.error('getCandidates error:', err);
    throw err;
  }
};

/**
 * Check if an address has already voted
 * @param {ethers.BrowserProvider} provider
 * @param {string} address
 */
export const checkHasVoted = async (provider, address) => {
  try {
    const contract = getContractRead(provider);
    return await contract.hasVoted(address);
  } catch (err) {
    console.error('checkHasVoted error:', err);
    throw err;
  }
};

/**
 * Cast a vote for a candidate via MetaMask transaction
 * @param {ethers.JsonRpcSigner} signer
 * @param {number} candidateId
 */
export const castVote = async (signer, candidateId) => {
  try {
    const contract = getContractWrite(signer);
    const tx = await contract.castVote(candidateId);
    // Wait for 1 confirmation
    const receipt = await tx.wait(1);
    return receipt;
  } catch (err) {
    console.error('castVote error:', err);
    throw err;
  }
};

/**
 * Check if election is currently active
 * @param {ethers.BrowserProvider} provider
 */
export const isElectionActive = async (provider) => {
  try {
    const contract = getContractRead(provider);
    return await contract.electionActive();
  } catch (err) {
    console.error('isElectionActive error:', err);
    return false;
  }
};

/**
 * Get election winner (only after election ends)
 * @param {ethers.BrowserProvider} provider
 */
export const getWinner = async (provider) => {
  try {
    const contract = getContractRead(provider);
    const [winnerName, winnerVotes] = await contract.getWinner();
    return { winnerName, winnerVotes: Number(winnerVotes) };
  } catch (err) {
    console.error('getWinner error:', err);
    throw err;
  }
};

/**
 * Get total vote count
 * @param {ethers.BrowserProvider} provider
 */
export const getTotalVotes = async (provider) => {
  try {
    const contract = getContractRead(provider);
    const total = await contract.totalVotes();
    return Number(total);
  } catch (err) {
    return 0;
  }
};

// ── Admin Functions ──────────────────────────────────────────

/**
 * Start the election (admin only)
 */
export const startElection = async (signer) => {
  const contract = getContractWrite(signer);
  const tx = await contract.startElection();
  return tx.wait(1);
};

/**
 * End the election (admin only)
 */
export const endElection = async (signer) => {
  const contract = getContractWrite(signer);
  const tx = await contract.endElection();
  return tx.wait(1);
};

/**
 * Add a candidate (admin only)
 */
export const addCandidateOnChain = async (signer, name, department, position) => {
  const contract = getContractWrite(signer);
  const tx = await contract.addCandidate(name, department, position);
  return tx.wait(1);
};
