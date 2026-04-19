// ============================================================
// wallet.js — MetaMask / ethers.js wallet utility functions
// ============================================================
import { ethers } from 'ethers';
import { SUPPORTED_CHAIN_ID } from './contract';

/**
 * Check if MetaMask is installed in the browser
 */
export const isMetaMaskInstalled = () => {
  return typeof window !== 'undefined' && Boolean(window.ethereum?.isMetaMask);
};

/**
 * Request MetaMask connection and return provider + signer + address
 */
export const connectWallet = async () => {
  if (!isMetaMaskInstalled()) {
    throw new Error('MetaMask is not installed. Please install it from metamask.io');
  }

  // Request account access
  await window.ethereum.request({ method: 'eth_requestAccounts' });

  const provider = new ethers.BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  const address = await signer.getAddress();
  const network = await provider.getNetwork();

  return { provider, signer, address, chainId: network.chainId.toString(16) };
};

/**
 * Get already-connected accounts without prompting
 */
export const getConnectedAccounts = async () => {
  if (!isMetaMaskInstalled()) return [];
  const accounts = await window.ethereum.request({ method: 'eth_accounts' });
  return accounts;
};

/**
 * Switch or add Sepolia testnet to MetaMask
 */
export const switchToSupportedNetwork = async () => {
  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: SUPPORTED_CHAIN_ID }],
    });
  } catch (switchError) {
    // Chain not added yet — add it
    if (switchError.code === 4902) {
      await window.ethereum.request({
        method: 'wallet_addEthereumChain',
        params: [{
          chainId: SUPPORTED_CHAIN_ID,
          chainName: 'Sepolia Test Network',
          nativeCurrency: { name: 'SepoliaETH', symbol: 'ETH', decimals: 18 },
          rpcUrls: ['https://sepolia.infura.io/v3/'],
          blockExplorerUrls: ['https://sepolia.etherscan.io'],
        }],
      });
    } else {
      throw switchError;
    }
  }
};

/**
 * Format an Ethereum address for display: 0x1234...abcd
 */
export const formatAddress = (address) => {
  if (!address) return '';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

/**
 * Get current chain name from chainId
 */
export const getNetworkName = (chainId) => {
  const networks = {
    '1': 'Ethereum Mainnet',
    'aa36a7': 'Sepolia Testnet',
    '5': 'Goerli Testnet',
    '137': 'Polygon Mainnet',
    '80001': 'Mumbai Testnet',
  };
  const key = chainId?.toString().replace('0x', '').toLowerCase();
  return networks[key] || `Chain ${chainId}`;
};
