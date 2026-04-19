// ============================================================
// WalletConnect.jsx — MetaMask connect button with status
// ============================================================
import { useWallet } from '../context/WalletContext';
import { isMetaMaskInstalled } from '../services/wallet';

const WalletConnect = ({ compact = false }) => {
  const {
    isConnected,
    isConnecting,
    formattedAddress,
    networkName,
    isCorrectNetwork,
    walletError,
    connectWallet,
    switchNetwork,
  } = useWallet();

  if (!isMetaMaskInstalled()) {
    return (
      <a
        href="https://metamask.io/download/"
        target="_blank"
        rel="noreferrer"
        style={styles.installBtn}
      >
        🦊 Install MetaMask
      </a>
    );
  }

  if (!isConnected) {
    return (
      <button
        onClick={connectWallet}
        disabled={isConnecting}
        style={compact ? styles.connectBtnCompact : styles.connectBtn}
      >
        {isConnecting ? (
          <span style={styles.spinner}>◌</span>
        ) : (
          <>🦊 {compact ? 'Connect' : 'Connect Wallet'}</>
        )}
      </button>
    );
  }

  if (!isCorrectNetwork) {
    return (
      <div style={compact ? styles.networkWarnCompact : styles.networkWarn}>
        <span>⚠ Wrong Network</span>
        <button onClick={switchNetwork} style={styles.switchBtn}>
          Switch to Sepolia
        </button>
      </div>
    );
  }

  // Connected & correct network
  return (
    <div style={compact ? styles.connectedCompact : styles.connected}>
      <div style={styles.dot} />
      <div>
        <div style={styles.address}>{formattedAddress}</div>
        {!compact && <div style={styles.network}>{networkName}</div>}
      </div>
    </div>
  );
};

const styles = {
  connectBtn: {
    background: 'linear-gradient(135deg, #00ff88, #00c8ff)',
    color: '#000',
    border: 'none',
    padding: '0.65rem 1.5rem',
    borderRadius: '8px',
    cursor: 'pointer',
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    fontSize: '0.95rem',
    transition: 'all 0.2s',
    boxShadow: '0 0 20px rgba(0,255,136,0.3)',
  },
  connectBtnCompact: {
    background: 'rgba(0, 255, 136, 0.15)',
    color: '#00ff88',
    border: '1px solid rgba(0, 255, 136, 0.4)',
    padding: '0.35rem 0.85rem',
    borderRadius: '6px',
    cursor: 'pointer',
    fontFamily: "'Syne', sans-serif",
    fontWeight: 600,
    fontSize: '0.8rem',
  },
  installBtn: {
    color: '#f6851b',
    textDecoration: 'none',
    border: '1px solid rgba(246, 133, 27, 0.4)',
    padding: '0.35rem 0.85rem',
    borderRadius: '6px',
    fontFamily: "'Syne', sans-serif",
    fontSize: '0.8rem',
  },
  connected: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    background: 'rgba(0, 255, 136, 0.07)',
    border: '1px solid rgba(0, 255, 136, 0.2)',
    padding: '0.5rem 1rem',
    borderRadius: '8px',
  },
  connectedCompact: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    background: 'rgba(0, 255, 136, 0.07)',
    border: '1px solid rgba(0, 255, 136, 0.2)',
    padding: '0.3rem 0.75rem',
    borderRadius: '6px',
  },
  dot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    background: '#00ff88',
    boxShadow: '0 0 6px #00ff88',
    flexShrink: 0,
  },
  address: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.8rem',
    color: '#00ff88',
  },
  network: {
    fontSize: '0.7rem',
    color: 'rgba(255,255,255,0.4)',
    fontFamily: "'JetBrains Mono', monospace",
  },
  networkWarn: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    color: '#ffaa00',
    fontSize: '0.85rem',
    fontFamily: "'Syne', sans-serif",
  },
  networkWarnCompact: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    color: '#ffaa00',
    fontSize: '0.75rem',
    fontFamily: "'Syne', sans-serif",
  },
  switchBtn: {
    background: 'rgba(255, 170, 0, 0.15)',
    color: '#ffaa00',
    border: '1px solid rgba(255,170,0,0.4)',
    padding: '0.25rem 0.6rem',
    borderRadius: '5px',
    cursor: 'pointer',
    fontFamily: "'Syne', sans-serif",
    fontSize: '0.75rem',
  },
  spinner: {
    display: 'inline-block',
    animation: 'spin 1s linear infinite',
  },
};

export default WalletConnect;
