// ============================================================
// seed.js — Populate MongoDB with demo data for development
// Run: node src/seed.js
// ============================================================
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Candidate = require('./models/Candidate');
const Election = require('./models/Election');

const connectDB = require('./config/db');

const seed = async () => {
  await connectDB();

  console.log('🌱 Seeding database...\n');

  // Clear existing data
  await User.deleteMany({});
  await Candidate.deleteMany({});
  await Election.deleteMany({});
  console.log('✓ Cleared existing data');

  // ── Create Admin ──────────────────────────────────────────
  const admin = await User.create({
    name: 'Election Administrator',
    universityId: 'ADMIN001',
    email: 'admin@university.edu',
    password: 'admin123',
    department: 'Administration',
    walletAddress: '0x0000000000000000000000000000000000000001',
    role: 'admin',
    isVerified: true,
  });
  console.log(`✓ Admin created: ${admin.universityId} / admin123`);

  // ── Create Students ───────────────────────────────────────
  const students = [
    {
      name: 'Aditya Kumar',
      universityId: 'CS21B001',
      email: 'aditya@student.edu',
      password: 'demo123',
      department: 'Computer Science',
      walletAddress: '0x1111111111111111111111111111111111111111',
      isVerified: true,
    },
    {
      name: 'Bhavna Singh',
      universityId: 'EC21B002',
      email: 'bhavna@student.edu',
      password: 'demo123',
      department: 'Electronics & Communication',
      walletAddress: '0x2222222222222222222222222222222222222222',
      isVerified: true,
    },
    {
      name: 'Chirag Mehta',
      universityId: 'ME21B003',
      email: 'chirag@student.edu',
      password: 'demo123',
      department: 'Mechanical Engineering',
      walletAddress: '0x3333333333333333333333333333333333333333',
      isVerified: true,
      hasVoted: true,
      voteTxHash: '0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890',
      votedAt: new Date(),
      votedCandidateId: 1,
    },
    {
      name: 'Divya Reddy',
      universityId: 'CE21B004',
      email: 'divya@student.edu',
      password: 'demo123',
      department: 'Civil Engineering',
      isVerified: true,
    },
    {
      name: 'Eshan Joshi',
      universityId: 'IT21B005',
      email: 'eshan@student.edu',
      password: 'demo123',
      department: 'Information Technology',
      isVerified: false, // Unverified — for testing verification flow
    },
  ];

  for (const s of students) {
    await User.create(s);
  }
  console.log(`✓ ${students.length} students created (password: demo123)`);

  // ── Create Candidates ─────────────────────────────────────
  const candidates = [
    {
      contractId: 1,
      name: 'Arjun Sharma',
      position: 'President',
      department: 'Computer Science',
      description: 'Passionate about student welfare and digital innovation.',
      voteCount: 42,
    },
    {
      contractId: 2,
      name: 'Priya Patel',
      position: 'President',
      department: 'Electronics & Communication',
      description: 'Committed to transparent governance and inclusive policies.',
      voteCount: 31,
    },
    {
      contractId: 3,
      name: 'Rahul Gupta',
      position: 'Vice President',
      department: 'Mechanical Engineering',
      description: 'Focused on infrastructure and campus development.',
      voteCount: 28,
    },
    {
      contractId: 4,
      name: 'Sneha Nair',
      position: 'Secretary',
      department: 'Civil Engineering',
      description: 'Dedicated to improving student-faculty communication.',
      voteCount: 19,
    },
  ];

  for (const c of candidates) {
    await Candidate.create({ ...c, addedBy: admin._id });
  }
  console.log(`✓ ${candidates.length} candidates created`);

  // ── Create Election ───────────────────────────────────────
await Election.create({
  title: 'University Student Council Election 2026',
  description: 'Annual election for the Student Council positions.',

  status: 'active', // keep existing

  isActive: true, // ✅ IMPORTANT

  startTime: new Date(), // ✅ election starts now
  endTime: new Date(Date.now() + 24 * 60 * 60 * 1000), // ✅ ends after 1 day

  createdBy: admin._id,
});

console.log('✓ Election created (status: active)');
}