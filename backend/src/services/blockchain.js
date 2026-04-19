// ============================================================
// services/blockchain.js — ethers.js provider initialization
// Manages provider, signer, and connection health
// ============================================================
const { ethers } = require('ethers');

let provider = null;
let adminSigner = null;

/**
 * Initialize the ethers.js JSON-RPC provider
 * Call this once at server startup
 */
const initProvider = () => {
  try {
    const rpcUrl = process.env.RPC_URL;
    if (!rpcUrl) {
      console.warn('⚠️  RPC_URL not set — blockchain features disabled');
      return null;
    }

    provider = new ethers.JsonRpcProvider(rpcUrl);

    provider.on('error', (err) => {
      console.error('Provider error:', err.message);
    });

    console.log(`⛓  Blockchain provider initialized: ${rpcUrl.split('/')[2]}`);

    // Initialize admin signer if private key is available
    if (process.env.ADMIN_PRIVATE_KEY && process.env.ADMIN_PRIVATE_KEY.length === 66) {
      adminSigner = new ethers.Wallet(process.env.ADMIN_PRIVATE_KEY, provider);
      console.log(`🔑  Admin signer: ${adminSigner.address}`);
    }

    return provider;
  } catch (error) {
    console.error('Failed to initialize blockchain provider:', error.message);
    return null;
  }
};

/**
 * Get the current provider instance (lazy init if needed)
 */
const getProvider = () => {
  if (!provider) initProvider();
  return provider;
};

/**
 * Get the admin signer for sending transactions
 */
const getAdminSigner = () => adminSigner;

/**
 * Check provider connection health
 */
const checkConnection = async () => {
  try {
    const p = getProvider();
    if (!p) return { connected: false, error: 'Provider not initialized' };
    const network = await p.getNetwork();
    const block = await p.getBlockNumber();
    return {
      connected: true,
      network: network.name,
      chainId: network.chainId.toString(),
      latestBlock: block,
    };
  } catch (error) {
    return { connected: false, error: error.message };
  }
};

/**
 * Verify that a transaction hash exists on-chain
 * @param {string} txHash - Ethereum transaction hash
 */
const verifyTransaction = async (txHash) => {
  try {
    const p = getProvider();
    if (!p) throw new Error('Provider not available');
    const tx = await p.getTransaction(txHash);
    const receipt = tx ? await p.getTransactionReceipt(txHash) : null;
    return {
      exists: Boolean(tx),
      confirmed: receipt?.status === 1,
      blockNumber: receipt?.blockNumber || null,
      from: tx?.from || null,
    };
  } catch (error) {
    throw new Error(`Transaction verification failed: ${error.message}`);
  }
};

module.exports = {
  initProvider,
  getProvider,
  getAdminSigner,
  checkConnection,
  verifyTransaction,
};
