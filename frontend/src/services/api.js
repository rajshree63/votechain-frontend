// ============================================================
// api.js — Backend API service layer using Axios
// Base URL: http://localhost:5000/api (configure via env)
// ============================================================
import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// ── Request Interceptor: attach JWT token ────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('votechain_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response Interceptor: handle 401 globally ───────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('votechain_token');
      localStorage.removeItem('votechain_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ── Auth Endpoints ───────────────────────────────────────────

/** Register a new student */
export const registerStudent = async (data) => {
  const res = await api.post('/auth/register', data);
  return res.data;
};

/** Login with university ID and password */
export const loginStudent = async (credentials) => {
  const res = await api.post('/auth/login', credentials);
  return res.data; // { token, user }
};

/** Get current user profile */
export const getProfile = async () => {
  const res = await api.get('/auth/profile');
  return res.data;
};

/** Verify voter eligibility */
export const verifyVoter = async (walletAddress) => {
  const res = await api.post('/auth/verify-voter', { walletAddress });
  return res.data;
};

// ── Candidate Endpoints ──────────────────────────────────────

/** Get all candidates from backend */
export const fetchCandidates = async () => {
  const res = await api.get('/candidates');
  return res.data;
};

/** Add a new candidate (admin) */
export const addCandidate = async (candidateData) => {
  const res = await api.post('/candidates', candidateData);
  return res.data;
};

// ── Vote Endpoints ───────────────────────────────────────────

/** Record vote in backend after blockchain confirmation */
export const recordVote = async (voteData) => {
  const res = await api.post('/votes/record', voteData);
  return res.data;
};

/** Check if current user has voted */
export const checkVoteStatus = async () => {
  const res = await api.get('/votes/status');
  return res.data;
};

// ── Admin Endpoints ──────────────────────────────────────────

/** Get all registered voters (admin) */
export const getVoters = async () => {
  const res = await api.get('/admin/voters');
  return res.data;
};

/** Get voting statistics (admin) */
export const getStats = async () => {
  const res = await api.get('/admin/stats');
  return res.data;
};

/** Update election status (admin) */
export const updateElectionStatus = async (status) => {
  const res = await api.post('/admin/election-status', { status });
  return res.data;
};

export default api;
