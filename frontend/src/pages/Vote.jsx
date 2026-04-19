// ============================================================
// Vote.jsx — Main voting interface with blockchain transaction
// Verifies eligibility, shows candidates, confirms via MetaMask
// ============================================================
import { useState, useEffect } from 'react';
import { useWallet } from '../context/WalletContext';
import { useAuth } from '../context/AuthContext';
import CandidateCard from '../components/CandidateCard';
import WalletConnect from '../components/WalletConnect';
import {
  getCandidates,
  castVote,
  checkHasVoted,
  isElectionActive,
} from '../services/contract';
import { recordVote, checkVoteStatus } from '../services/api';

// Voting states enum
const STATE = {
  LOADING: 'loading',
  WALLET_REQUIRED: 'wallet_required',
  ELECTION_INACTIVE: 'inactive',
  ALREADY_VOTED: 'already_voted',
  READY: 'ready',
  CONFIRMING: 'confirming',
  TRANSACTING: 'transacting',
  SUCCESS: 'success',
  ERROR: 'error',
};

const Vote = () => {
  const { provider, signer, address, isConnected } = useWallet();
  const { user } = useAuth();

  const [state, setState] = useState(STATE.LOADING);
  const [candidates, setCandidates] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [txHash, setTxHash] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Load election data and check eligibility
  useEffect(() => {
    const init = async () => {
      if (!isConnected) {
        setState(STATE.WALLET_REQUIRED);
        return;
      }
      setState(STATE.LOADING);
      try {
        // Check election status
        const active = await isElectionActive(provider);
        if (!active) {
          setState(STATE.ELECTION_INACTIVE);
          return;
        }

        // Check if already voted (blockchain + backend)
        const [onChainVoted] = await Promise.all([
          checkHasVoted(provider, address),
          checkVoteStatus().catch(() => ({ hasVoted: false })),
        ]);

        if (onChainVoted) {
          setState(STATE.ALREADY_VOTED);
          return;
        }

        // Load candidates
        const list = await getCandidates(provider);
        setCandidates(list);
        setState(STATE.READY);
      } catch (err) {
        console.error('Vote init error:', err);
        setErrorMsg('Failed to load election data. Check your network connection.');
        setState(STATE.ERROR);
      }
    };
    init();
  }, [isConnected, address, provider]);

  const handleVote = async () => {
    if (!selectedId) return;
    setState(STATE.TRANSACTING);
    try {
      // Send MetaMask transaction
      const receipt = await castVote(signer, selectedId);
      const hash = receipt.hash || receipt.transactionHash;
      setTxHash(hash);

      // Record in backend
      await recordVote({
        candidateId: selectedId,
        txHash: hash,
        voterAddress: address,
      }).catch(console.warn); // Non-critical

      setState(STATE.SUCCESS);
    } catch (err) {
      console.error('Vote transaction error:', err);
      if (err.code === 4001) {
        setErrorMsg('Transaction rejected by user.');
      } else {
        setErrorMsg(err.reason || err.message || 'Transaction failed.');
      }
      setState(STATE.ERROR);
    }
  };

  const selectedCandidate = candidates.find((c) => c.id === selectedId);

  // ── Render states ──────────────────────────────────────────

  if (state === STATE.LOADING) return <StatusScreen icon="◌" spin title="Loading election..." />;

  if (state === STATE.WALLET_REQUIRED) {
    return (
      <StatusScreen icon="🦊" title="Connect Your Wallet" subtitle="You need MetaMask to vote">
        <WalletConnect />
      </StatusScreen>
    );
  }

  if (state === STATE.ELECTION_INACTIVE) {
    return (
      <StatusScreen
        icon="🔒"
        title="Election Not Active"
        subtitle="The election has not started yet or has already ended."
        badge="Check back later"
      />
    );
  }

  if (state === STATE.ALREADY_VOTED) {
    return (
      <StatusScreen
        icon="✓"
        iconColor="#00ff88"
        title="Vote Already Cast"
        subtitle="Your vote has been recorded on the blockchain. Thank you for participating!"
        link={{ to: '/results', label: 'View Live Results →' }}
      />
    );
  }

  if (state === STATE.SUCCESS) {
    return (
      <div style={styles.page}>
        <div style={styles.successBox}>
          <div style={styles.successGlow} />
          <div style={styles.successIcon}>✓</div>
          <h2 style={styles.successTitle}>Vote Submitted!</h2>
          <p style={styles.successSub}>
            Your vote for <strong style={{ color: '#00ff88' }}>{selectedCandidate?.name}</strong> has been
            permanently recorded on the Ethereum blockchain.
          </p>
          {txHash && (
            <div style={styles.txBox}>
              <div style={styles.txLabel}>Transaction Hash</div>
              <div style={styles.txHash}>{txHash}</div>
              <a
                href={`https://sepolia.etherscan.io/tx/${txHash}`}
                target="_blank"
                rel="noreferrer"
                style={styles.etherscanLink}
              >
                View on Etherscan ↗
              </a>
            </div>
          )}
          <a href="/results" style={styles.resultsBtn}>View Live Results →</a>
        </div>
      </div>
    );
  }

  if (state === STATE.ERROR) {
    return (
      <StatusScreen
        icon="⚠"
        iconColor="#ff8080"
        title="Something went wrong"
        subtitle={errorMsg}
        link={{ to: '/vote', label: 'Try Again', onClick: () => setState(STATE.LOADING) }}
      />
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.headerBadge}>
            <span style={styles.liveDot} />
            Election Active
          </div>
          <h1 style={styles.title}>Cast Your Vote</h1>
          <p style={styles.subtitle}>
            Select a candidate and confirm your vote via MetaMask. This action is irreversible.
          </p>
          <div style={styles.voterInfo}>
            Voting as: <span style={styles.voterName}>{user?.name}</span>
            <span style={styles.voterSep}>·</span>
            <span style={styles.voterAddress}>
              {address?.slice(0, 6)}...{address?.slice(-4)}
            </span>
          </div>
        </div>

        {/* Candidates Grid */}
        <div style={styles.grid}>
          {candidates.map((c) => (
            <CandidateCard
              key={c.id}
              candidate={c}
              selected={selectedId === c.id}
              onSelect={setSelectedId}
              disabled={state === STATE.TRANSACTING}
            />
          ))}
        </div>

        {/* Vote Button */}
        <div style={styles.actionArea}>
          {selectedCandidate && (
            <p style={styles.selectionLabel}>
              Selected: <strong style={{ color: '#00ff88' }}>{selectedCandidate.name}</strong>
              {' — '}{selectedCandidate.position}
            </p>
          )}
          <button
            onClick={() => setState(STATE.CONFIRMING)}
            disabled={!selectedId || state === STATE.TRANSACTING}
            style={{
              ...styles.voteBtn,
              ...(!selectedId ? styles.voteBtnDisabled : {}),
            }}
          >
            {!selectedId ? 'Select a Candidate First' : 'Submit Vote via MetaMask →'}
          </button>
          <p style={styles.disclaimer}>
            ⚠ Voting is final. Once submitted, your vote cannot be changed or revoked.
          </p>
        </div>
      </div>

      {/* Confirmation Modal */}
      {state === STATE.CONFIRMING && (
        <div style={styles.modalOverlay} onClick={() => setState(STATE.READY)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalGlow} />
            <h3 style={styles.modalTitle}>Confirm Your Vote</h3>
            <div style={styles.modalCandidate}>
              <div style={styles.modalAvatar}>
                {selectedCandidate?.name.charAt(0)}
              </div>
              <div>
                <div style={styles.modalName}>{selectedCandidate?.name}</div>
                <div style={styles.modalPosition}>{selectedCandidate?.position}</div>
                <div style={styles.modalDept}>{selectedCandidate?.department}</div>
              </div>
            </div>
            <p style={styles.modalWarning}>
              This will open MetaMask to sign a blockchain transaction. Your vote is permanent.
            </p>
            <div style={styles.modalBtns}>
              <button onClick={() => setState(STATE.READY)} style={styles.cancelBtn}>
                Cancel
              </button>
              <button
                onClick={handleVote}
                disabled={state === STATE.TRANSACTING}
                style={styles.confirmBtn}
              >
                {state === STATE.TRANSACTING ? '⟳ Processing...' : '🦊 Confirm in MetaMask'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ── Helper: Status screens ─────────────────────────────────
const StatusScreen = ({ icon, spin, iconColor, title, subtitle, badge, link, children }) => (
  <div style={{
    minHeight: '100vh',
    background: '#08081a',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '5rem 1.5rem',
  }}>
    <div style={{ textAlign: 'center', maxWidth: '480px' }}>
      <div style={{
        fontSize: '3rem',
        marginBottom: '1.5rem',
        color: iconColor || 'rgba(255,255,255,0.5)',
        animation: spin ? 'spin 1.5s linear infinite' : 'none',
        display: 'inline-block',
      }}>
        {icon}
      </div>
      <h2 style={{
        fontFamily: "'Syne', sans-serif",
        fontWeight: 800,
        fontSize: '1.75rem',
        color: '#fff',
        margin: '0 0 0.75rem',
      }}>
        {title}
      </h2>
      {subtitle && (
        <p style={{
          fontFamily: "'Syne', sans-serif",
          color: 'rgba(255,255,255,0.5)',
          marginBottom: '1.5rem',
        }}>
          {subtitle}
        </p>
      )}
      {badge && (
        <div style={{
          display: 'inline-block',
          background: 'rgba(0,255,136,0.1)',
          border: '1px solid rgba(0,255,136,0.3)',
          color: '#00ff88',
          padding: '0.3rem 0.9rem',
          borderRadius: '20px',
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: '0.8rem',
          marginBottom: '1.5rem',
        }}>
          {badge}
        </div>
      )}
      {children}
      {link && (
        <a href={link.to} onClick={link.onClick} style={{
          display: 'inline-block',
          marginTop: '1.5rem',
          background: 'linear-gradient(135deg, #00ff88, #00c8ff)',
          color: '#000',
          textDecoration: 'none',
          padding: '0.75rem 1.75rem',
          borderRadius: '8px',
          fontFamily: "'Syne', sans-serif",
          fontWeight: 700,
          fontSize: '0.95rem',
        }}>
          {link.label}
        </a>
      )}
    </div>
  </div>
);

const styles = {
  page: {
    minHeight: '100vh',
    background: '#08081a',
    padding: '5rem 1.5rem 3rem',
    position: 'relative',
  },
  container: {
    maxWidth: '1000px',
    margin: '0 auto',
  },
  header: {
    textAlign: 'center',
    marginBottom: '3rem',
  },
  headerBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.5rem',
    background: 'rgba(0,255,136,0.1)',
    border: '1px solid rgba(0,255,136,0.3)',
    color: '#00ff88',
    padding: '0.35rem 1rem',
    borderRadius: '20px',
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.75rem',
    marginBottom: '1.5rem',
    letterSpacing: '0.05em',
  },
  liveDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    background: '#00ff88',
    boxShadow: '0 0 6px #00ff88',
    animation: 'pulse 2s ease-in-out infinite',
    display: 'inline-block',
  },
  title: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 800,
    fontSize: 'clamp(2rem, 5vw, 3rem)',
    color: '#fff',
    margin: '0 0 1rem',
    letterSpacing: '-0.03em',
  },
  subtitle: {
    fontFamily: "'Syne', sans-serif",
    color: 'rgba(255,255,255,0.5)',
    fontSize: '1rem',
    maxWidth: '480px',
    margin: '0 auto 1rem',
    lineHeight: 1.6,
  },
  voterInfo: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.8rem',
    color: 'rgba(255,255,255,0.4)',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    justifyContent: 'center',
  },
  voterName: { color: '#00ff88' },
  voterSep: { opacity: 0.4 },
  voterAddress: { color: 'rgba(0,200,255,0.7)' },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: '1.25rem',
    marginBottom: '2.5rem',
  },
  actionArea: {
    textAlign: 'center',
    maxWidth: '480px',
    margin: '0 auto',
  },
  selectionLabel: {
    fontFamily: "'Syne', sans-serif",
    color: 'rgba(255,255,255,0.6)',
    fontSize: '0.9rem',
    marginBottom: '1rem',
  },
  voteBtn: {
    width: '100%',
    background: 'linear-gradient(135deg, #00ff88, #00c8ff)',
    color: '#000',
    border: 'none',
    borderRadius: '12px',
    padding: '1rem 2rem',
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    fontSize: '1rem',
    cursor: 'pointer',
    boxShadow: '0 0 32px rgba(0,255,136,0.3)',
    transition: 'all 0.2s',
  },
  voteBtnDisabled: {
    background: 'rgba(255,255,255,0.08)',
    color: 'rgba(255,255,255,0.3)',
    boxShadow: 'none',
    cursor: 'not-allowed',
  },
  disclaimer: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.72rem',
    color: 'rgba(255,200,0,0.5)',
    marginTop: '1rem',
  },
  // Modal
  modalOverlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.8)',
    backdropFilter: 'blur(6px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: '1.5rem',
  },
  modal: {
    position: 'relative',
    background: '#0f1024',
    border: '1px solid rgba(0,255,136,0.25)',
    borderRadius: '20px',
    padding: '2.5rem',
    maxWidth: '440px',
    width: '100%',
    overflow: 'hidden',
  },
  modalGlow: {
    position: 'absolute',
    inset: 0,
    background: 'radial-gradient(ellipse at 50% -20%, rgba(0,255,136,0.1), transparent 60%)',
    pointerEvents: 'none',
  },
  modalTitle: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 800,
    fontSize: '1.4rem',
    color: '#fff',
    margin: '0 0 1.5rem',
    textAlign: 'center',
    position: 'relative',
  },
  modalCandidate: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    background: 'rgba(0,255,136,0.05)',
    border: '1px solid rgba(0,255,136,0.2)',
    borderRadius: '12px',
    padding: '1rem',
    marginBottom: '1.5rem',
    position: 'relative',
  },
  modalAvatar: {
    width: '52px',
    height: '52px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #00ff88, #00c8ff)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'Syne', sans-serif",
    fontWeight: 800,
    fontSize: '1.4rem',
    color: '#000',
    flexShrink: 0,
  },
  modalName: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    fontSize: '1rem',
    color: '#00ff88',
  },
  modalPosition: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.72rem',
    color: 'rgba(255,255,255,0.5)',
    marginTop: '0.2rem',
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
  },
  modalDept: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '0.8rem',
    color: 'rgba(255,255,255,0.35)',
    marginTop: '0.1rem',
  },
  modalWarning: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '0.85rem',
    color: 'rgba(255,200,80,0.7)',
    textAlign: 'center',
    marginBottom: '1.5rem',
    position: 'relative',
  },
  modalBtns: {
    display: 'grid',
    gridTemplateColumns: '1fr 1.5fr',
    gap: '0.75rem',
    position: 'relative',
  },
  cancelBtn: {
    background: 'rgba(255,255,255,0.06)',
    color: 'rgba(255,255,255,0.6)',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: '8px',
    padding: '0.8rem',
    fontFamily: "'Syne', sans-serif",
    fontSize: '0.9rem',
    cursor: 'pointer',
  },
  confirmBtn: {
    background: 'linear-gradient(135deg, #00ff88, #00c8ff)',
    color: '#000',
    border: 'none',
    borderRadius: '8px',
    padding: '0.8rem',
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    fontSize: '0.9rem',
    cursor: 'pointer',
    boxShadow: '0 0 20px rgba(0,255,136,0.25)',
  },
  // Success screen
  successBox: {
    position: 'relative',
    maxWidth: '500px',
    margin: '8rem auto 0',
    background: 'rgba(0,255,136,0.05)',
    border: '1px solid rgba(0,255,136,0.25)',
    borderRadius: '24px',
    padding: '3rem 2.5rem',
    textAlign: 'center',
    overflow: 'hidden',
  },
  successGlow: {
    position: 'absolute',
    inset: 0,
    background: 'radial-gradient(ellipse at 50% -10%, rgba(0,255,136,0.15), transparent 60%)',
    pointerEvents: 'none',
  },
  successIcon: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #00ff88, #00c8ff)',
    color: '#000',
    fontSize: '2rem',
    fontWeight: 700,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 1.5rem',
    position: 'relative',
  },
  successTitle: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 800,
    fontSize: '1.75rem',
    color: '#fff',
    margin: '0 0 0.75rem',
    position: 'relative',
  },
  successSub: {
    fontFamily: "'Syne', sans-serif",
    color: 'rgba(255,255,255,0.5)',
    lineHeight: 1.6,
    position: 'relative',
    marginBottom: '1.5rem',
  },
  txBox: {
    background: 'rgba(0,0,0,0.3)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '10px',
    padding: '1rem',
    marginBottom: '1.5rem',
    position: 'relative',
  },
  txLabel: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.7rem',
    color: 'rgba(255,255,255,0.35)',
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    marginBottom: '0.5rem',
  },
  txHash: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.7rem',
    color: 'rgba(0,200,255,0.7)',
    wordBreak: 'break-all',
    marginBottom: '0.5rem',
  },
  etherscanLink: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '0.8rem',
    color: '#00ff88',
    textDecoration: 'none',
  },
  resultsBtn: {
    display: 'inline-block',
    background: 'linear-gradient(135deg, #00ff88, #00c8ff)',
    color: '#000',
    textDecoration: 'none',
    padding: '0.85rem 2rem',
    borderRadius: '10px',
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    fontSize: '0.95rem',
    position: 'relative',
  },
};

export default Vote;
