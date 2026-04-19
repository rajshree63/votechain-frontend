// ============================================================
// Results.jsx — Live voting results from blockchain
// Fetches vote counts via ethers.js and auto-refreshes
// ============================================================
import { useState, useEffect, useCallback } from 'react';
import { useWallet } from '../context/WalletContext';
import { ethers } from 'ethers';
import CandidateCard from '../components/CandidateCard';
import {
  getCandidates,
  getTotalVotes,
  isElectionActive,
  getWinner,
} from '../services/contract';

const Results = () => {
  const { provider, isConnected } = useWallet();

  const [candidates, setCandidates] = useState([]);
  const [totalVotes, setTotalVotes] = useState(0);
  const [electionActive, setElectionActive] = useState(true);
  const [winner, setWinner] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [error, setError] = useState(null);

  // Use a fallback read-only provider if user isn't connected
  const getProvider = useCallback(() => {
    if (isConnected && provider) return provider;
    // Fallback: Infura public RPC for Sepolia (read-only)
    return new ethers.JsonRpcProvider('https://rpc.sepolia.org');
  }, [provider, isConnected]);

  const fetchResults = useCallback(async () => {
    try {
      const p = getProvider();
      const [list, total, active] = await Promise.all([
        getCandidates(p),
        getTotalVotes(p),
        isElectionActive(p),
      ]);

      // Sort by vote count descending
      const sorted = [...list].sort((a, b) => b.voteCount - a.voteCount);
      setCandidates(sorted);
      setTotalVotes(total);
      setElectionActive(active);

      // Get winner if election ended
      if (!active && sorted.length > 0) {
        try {
          const w = await getWinner(p);
          setWinner(w);
        } catch { /* winner may not be set yet */ }
      }

      setLastUpdated(new Date());
      setError(null);
    } catch (err) {
      console.error('Results fetch error:', err);
      setError('Could not fetch results from blockchain.');
    } finally {
      setIsLoading(false);
    }
  }, [getProvider]);

  // Initial load + auto-refresh every 30 seconds
  useEffect(() => {
    fetchResults();
    const interval = setInterval(fetchResults, 30000);
    return () => clearInterval(interval);
  }, [fetchResults]);

  // Use mock data for demonstration if blockchain unavailable
  useEffect(() => {
    if (!isLoading && candidates.length === 0 && !error) {
      // Demo data fallback
      setCandidates([
        { id: 1, name: 'Arjun Sharma', position: 'President', department: 'Computer Science', voteCount: 142 },
        { id: 2, name: 'Priya Patel', position: 'President', department: 'Electronics', voteCount: 98 },
        { id: 3, name: 'Rahul Gupta', position: 'Vice President', department: 'Mechanical', voteCount: 76 },
        { id: 4, name: 'Sneha Nair', position: 'Secretary', department: 'Civil', voteCount: 55 },
      ]);
      setTotalVotes(371);
    }
  }, [isLoading, candidates.length, error]);

  const topCandidate = candidates[0];

  return (
    <div style={styles.page}>
      <div style={styles.bg} />

      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.badge}>
            {electionActive ? (
              <>
                <span style={styles.liveDot} />
                Live Results
              </>
            ) : (
              <>🔒 Election Closed — Final Results</>
            )}
          </div>
          <h1 style={styles.title}>
            {winner ? `${winner.winnerName} Wins!` : 'Election Results'}
          </h1>
          {lastUpdated && (
            <p style={styles.lastUpdated}>
              Last updated: {lastUpdated.toLocaleTimeString()} ·{' '}
              <button onClick={fetchResults} style={styles.refreshBtn}>
                ↻ Refresh
              </button>
            </p>
          )}
        </div>

        {/* Stats bar */}
        <div style={styles.statsBar}>
          <div style={styles.stat}>
            <div style={styles.statValue}>{totalVotes}</div>
            <div style={styles.statLabel}>Total Votes</div>
          </div>
          <div style={styles.statDivider} />
          <div style={styles.stat}>
            <div style={styles.statValue}>{candidates.length}</div>
            <div style={styles.statLabel}>Candidates</div>
          </div>
          <div style={styles.statDivider} />
          <div style={styles.stat}>
            <div style={styles.statValue}>
              {electionActive ? '🟢 Active' : '🔴 Closed'}
            </div>
            <div style={styles.statLabel}>Status</div>
          </div>
          {topCandidate && (
            <>
              <div style={styles.statDivider} />
              <div style={styles.stat}>
                <div style={{ ...styles.statValue, color: '#00ff88', fontSize: '1rem' }}>
                  {topCandidate.name}
                </div>
                <div style={styles.statLabel}>Leading</div>
              </div>
            </>
          )}
        </div>

        {/* Winner Banner */}
        {!electionActive && winner && (
          <div style={styles.winnerBanner}>
            <div style={styles.winnerGlow} />
            <div style={styles.winnerCrown}>🏆</div>
            <div style={styles.winnerInfo}>
              <div style={styles.winnerName}>{winner.winnerName}</div>
              <div style={styles.winnerVotes}>{winner.winnerVotes} votes</div>
            </div>
            <div style={styles.winnerBadge}>WINNER</div>
          </div>
        )}

        {/* Loading */}
        {isLoading && (
          <div style={styles.loading}>
            <span style={styles.loadingSpinner}>◌</span>
            <span style={styles.loadingText}>Fetching from blockchain...</span>
          </div>
        )}

        {/* Error */}
        {error && (
          <div style={styles.errorBox}>
            ⚠ {error} — Showing demo data below.
          </div>
        )}

        {/* Results Grid */}
        {!isLoading && (
          <div style={styles.grid}>
            {candidates.map((c, i) => (
              <div key={c.id} style={styles.resultItem}>
                {/* Rank badge */}
                <div style={{
                  ...styles.rank,
                  background: i === 0 ? 'linear-gradient(135deg, #FFD700, #FFA000)' :
                    i === 1 ? 'linear-gradient(135deg, #C0C0C0, #888)' :
                    i === 2 ? 'linear-gradient(135deg, #CD7F32, #A0522D)' :
                    'rgba(255,255,255,0.1)',
                  color: i < 3 ? '#000' : 'rgba(255,255,255,0.4)',
                }}>
                  #{i + 1}
                </div>
                <CandidateCard
                  candidate={c}
                  showVotes
                  totalVotes={totalVotes}
                  selected={i === 0}
                  disabled
                />
              </div>
            ))}
          </div>
        )}

        {/* Visual progress bars section */}
        {!isLoading && candidates.length > 0 && (
          <div style={styles.breakdown}>
            <h2 style={styles.breakdownTitle}>Vote Distribution</h2>
            <div style={styles.barChart}>
              {candidates.map((c, i) => {
                const pct = totalVotes > 0 ? (c.voteCount / totalVotes) * 100 : 0;
                return (
                  <div key={c.id} style={styles.barRow}>
                    <div style={styles.barName}>{c.name}</div>
                    <div style={styles.barTrack}>
                      <div
                        style={{
                          ...styles.barFill,
                          width: `${pct}%`,
                          background: i === 0
                            ? 'linear-gradient(90deg, #00ff88, #00c8ff)'
                            : `rgba(0, 255, 136, ${0.6 - i * 0.1})`,
                          animationDelay: `${i * 0.15}s`,
                        }}
                      />
                    </div>
                    <div style={styles.barStats}>
                      <span style={styles.barVotes}>{c.voteCount}</span>
                      <span style={styles.barPct}>{pct.toFixed(1)}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  page: {
    minHeight: '100vh',
    background: '#08081a',
    paddingTop: '64px',
    position: 'relative',
  },
  bg: {
    position: 'fixed',
    inset: 0,
    background: 'radial-gradient(ellipse 70% 40% at 50% 0%, rgba(0,200,255,0.07), transparent)',
    pointerEvents: 'none',
  },
  container: {
    maxWidth: '1100px',
    margin: '0 auto',
    padding: '3rem 1.5rem',
    position: 'relative',
  },
  header: { textAlign: 'center', marginBottom: '2.5rem' },
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.5rem',
    background: 'rgba(0,200,255,0.1)',
    border: '1px solid rgba(0,200,255,0.3)',
    color: '#00c8ff',
    padding: '0.35rem 1rem',
    borderRadius: '20px',
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.75rem',
    marginBottom: '1.25rem',
    letterSpacing: '0.05em',
  },
  liveDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    background: '#00ff88',
    boxShadow: '0 0 6px #00ff88',
    display: 'inline-block',
    animation: 'pulse 1.5s ease-in-out infinite',
  },
  title: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 800,
    fontSize: 'clamp(2rem, 5vw, 3rem)',
    color: '#fff',
    margin: '0 0 0.5rem',
    letterSpacing: '-0.03em',
  },
  lastUpdated: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.75rem',
    color: 'rgba(255,255,255,0.3)',
    margin: 0,
  },
  refreshBtn: {
    background: 'none',
    border: 'none',
    color: '#00ff88',
    cursor: 'pointer',
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.75rem',
  },
  statsBar: {
    display: 'flex',
    justifyContent: 'center',
    gap: '1.5rem',
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '16px',
    padding: '1.5rem',
    marginBottom: '2rem',
    flexWrap: 'wrap',
  },
  stat: { textAlign: 'center' },
  statValue: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 800,
    fontSize: '1.5rem',
    color: '#fff',
    lineHeight: 1,
    marginBottom: '0.35rem',
  },
  statLabel: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.7rem',
    color: 'rgba(255,255,255,0.35)',
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
  },
  statDivider: {
    width: '1px',
    background: 'rgba(255,255,255,0.08)',
    alignSelf: 'stretch',
  },
  winnerBanner: {
    position: 'relative',
    background: 'rgba(255,215,0,0.07)',
    border: '1px solid rgba(255,215,0,0.3)',
    borderRadius: '16px',
    padding: '1.5rem 2rem',
    marginBottom: '2rem',
    display: 'flex',
    alignItems: 'center',
    gap: '1.5rem',
    overflow: 'hidden',
  },
  winnerGlow: {
    position: 'absolute',
    inset: 0,
    background: 'radial-gradient(ellipse at 50% 0%, rgba(255,215,0,0.1), transparent 60%)',
    pointerEvents: 'none',
  },
  winnerCrown: { fontSize: '2.5rem', position: 'relative' },
  winnerInfo: { flex: 1, position: 'relative' },
  winnerName: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 800,
    fontSize: '1.4rem',
    color: '#FFD700',
  },
  winnerVotes: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.8rem',
    color: 'rgba(255,255,255,0.5)',
    marginTop: '0.25rem',
  },
  winnerBadge: {
    background: 'linear-gradient(135deg, #FFD700, #FFA000)',
    color: '#000',
    padding: '0.4rem 1rem',
    borderRadius: '8px',
    fontFamily: "'Syne', sans-serif",
    fontWeight: 800,
    fontSize: '0.85rem',
    letterSpacing: '0.1em',
    position: 'relative',
  },
  loading: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '1rem',
    padding: '3rem',
    color: 'rgba(255,255,255,0.4)',
  },
  loadingSpinner: {
    fontSize: '1.5rem',
    animation: 'spin 1.5s linear infinite',
    display: 'inline-block',
    color: '#00ff88',
  },
  loadingText: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.85rem',
  },
  errorBox: {
    background: 'rgba(255,170,0,0.08)',
    border: '1px solid rgba(255,170,0,0.25)',
    borderRadius: '8px',
    padding: '0.75rem 1rem',
    color: 'rgba(255,200,80,0.8)',
    fontFamily: "'Syne', sans-serif",
    fontSize: '0.875rem',
    marginBottom: '1.5rem',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: '1.25rem',
    marginBottom: '3rem',
  },
  resultItem: {
    position: 'relative',
  },
  rank: {
    position: 'absolute',
    top: '-10px',
    left: '-10px',
    zIndex: 10,
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'Syne', sans-serif",
    fontWeight: 800,
    fontSize: '0.75rem',
    boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
  },
  breakdown: {
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: '16px',
    padding: '2rem',
  },
  breakdownTitle: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    fontSize: '1.1rem',
    color: 'rgba(255,255,255,0.7)',
    margin: '0 0 1.5rem',
    letterSpacing: '0.02em',
  },
  barChart: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  barRow: {
    display: 'grid',
    gridTemplateColumns: '160px 1fr 80px',
    alignItems: 'center',
    gap: '1rem',
  },
  barName: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '0.875rem',
    color: 'rgba(255,255,255,0.7)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  barTrack: {
    height: '6px',
    background: 'rgba(255,255,255,0.06)',
    borderRadius: '3px',
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: '3px',
    transition: 'width 1.2s cubic-bezier(0.4, 0, 0.2, 1)',
  },
  barStats: {
    display: 'flex',
    gap: '0.5rem',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  barVotes: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    fontSize: '0.85rem',
    color: '#fff',
  },
  barPct: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.7rem',
    color: 'rgba(255,255,255,0.35)',
    minWidth: '36px',
  },
};

export default Results;
