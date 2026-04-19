// ============================================================
// WalletContext.jsx — Global MetaMask wallet state management
// Provides wallet connection, address, network, and signer
// ============================================================
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import {
  connectWallet as connectWalletService,
  getConnectedAccounts,
  formatAddress,
  getNetworkName,
  switchToSupportedNetwork,
  isMetaMaskInstalled,
} from '../services/wallet';
import { SUPPORTED_CHAIN_ID } from '../services/contract';

const WalletContext = createContext(null);

export const WalletProvider = ({ children }) => {
  const [address, setAddress] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [walletError, setWalletError] = useState(null);
  const [isCorrectNetwork, setIsCorrectNetwork] = useState(false);

  // Check if already connected on page load
  useEffect(() => {
    const init = async () => {
      if (!isMetaMaskInstalled()) return;
      const accounts = await getConnectedAccounts();
      if (accounts.length > 0) {
        await connectWallet();
      }
    };
    init();
  }, []);

  // Listen for MetaMask account and network changes
  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = (accounts) => {
      if (accounts.length === 0) {
        // User disconnected
        setAddress(null);
        setSigner(null);
        setProvider(null);
      } else {
        setAddress(accounts[0]);
        connectWallet(); // Refresh signer
      }
    };

    const handleChainChanged = (newChainId) => {
      setChainId(newChainId);
      setIsCorrectNetwork(
        newChainId.toLowerCase() === `0x${SUPPORTED_CHAIN_ID.toLowerCase().replace('0x', '')}`
      );
      window.location.reload(); // Safest way to handle chain change
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    return () => {
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
      window.ethereum.removeListener('chainChanged', handleChainChanged);
    };
  }, []);

  const connectWallet = useCallback(async () => {
    setIsConnecting(true);
    setWalletError(null);
    try {
      const { provider, signer, address, chainId } = await connectWalletService();
      setProvider(provider);
      setSigner(signer);
      setAddress(address);
      setChainId(chainId);
      setIsCorrectNetwork(
        `0x${chainId}`.toLowerCase() === SUPPORTED_CHAIN_ID.toLowerCase()
      );
    } catch (err) {
      setWalletError(err.message);
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const switchNetwork = useCallback(async () => {
    try {
      await switchToSupportedNetwork();
    } catch (err) {
      setWalletError(err.message);
    }
  }, []);

  const disconnect = useCallback(() => {
    setAddress(null);
    setProvider(null);
    setSigner(null);
    setChainId(null);
  }, []);

  const value = {
    address,
    provider,
    signer,
    chainId,
    isConnected: Boolean(address),
    isConnecting,
    walletError,
    isCorrectNetwork,
    networkName: getNetworkName(chainId),
    formattedAddress: formatAddress(address),
    connectWallet,
    switchNetwork,
    disconnect,
  };

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
};

// Custom hook for consuming wallet context
export const useWallet = () => {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error('useWallet must be used within WalletProvider');
  return ctx;
};
