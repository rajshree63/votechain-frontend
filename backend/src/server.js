// ============================================================
// server.js — Server entry point
// Loads env, connects DB, initializes blockchain, starts HTTP server
// ============================================================
require('dotenv').config();

const app = require('./app');
const connectDB = require('./config/db');
const { initProvider } = require('./services/blockchain');

const PORT = process.env.PORT || 5000;

// ── Startup sequence ──────────────────────────────────────────
const start = async () => {
  try {
    // 1. Connect to MongoDB
    await connectDB();

    // 2. Initialize blockchain provider (non-blocking — app works without it)
    initProvider();

    // 3. Start HTTP server
    const server = app.listen(PORT, () => {
      console.log('');
      console.log('╔══════════════════════════════════════════╗');
      console.log('║        VoteChain Backend API             ║');
      console.log('╠══════════════════════════════════════════╣');
      console.log(`║  Server  : http://localhost:${PORT}          ║`);
      console.log(`║  Env     : ${(process.env.NODE_ENV || 'development').padEnd(30)}║`);
      console.log('║  Status  : Running ✅                    ║');
      console.log('╚══════════════════════════════════════════╝');
      console.log('');
    });

    // ── Graceful shutdown ──────────────────────────────────────
    const shutdown = (signal) => {
      console.log(`\n${signal} received — shutting down gracefully`);
      server.close(() => {
        console.log('HTTP server closed');
        process.exit(0);
      });
      // Force exit after 10s if connections don't close
      setTimeout(() => process.exit(1), 10000);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (reason, promise) => {
      console.error('Unhandled Rejection at:', promise, 'reason:', reason);
    });

  } catch (error) {
    console.error('Fatal startup error:', error.message);
    process.exit(1);
  }
};

start();
