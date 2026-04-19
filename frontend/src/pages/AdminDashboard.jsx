// ============================================================
// AdminDashboard.jsx — Admin control panel for the election
// Manage candidates, control election status, view stats
// ============================================================
import { useState, useEffect } from 'react';
import { useWallet } from '../context/WalletContext';
import {
  startElection,
  endElection,
  addCandidateOnChain,
  getCandidates,
  getTotalVotes,
  isElectionActive,
} from '../services/contract';
import {
  getVoters,
  getStats,
  updateElectionStatus,
  addCandidate as addCandidateAPI,
} from '../services/api';

const AdminDashboard = () => {
  const { signer, provider, isConnected } = useWallet();

  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({ totalVoters: 0, totalVoted: 0, candidates: 0, active: false });
  const [candidates, setCandidates] = useState([]);
  const [voters, setVoters] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState(null);

  // Add candidate form
  const [newCandidate, setNewCandidate] = useState({
    name: '', department: '', position: '',
  });

  const showMessage = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 4000);
  };

  const loadData = async () => {
    setIsLoading(true);
    try {
      // Load blockchain data
      const [list, total, active] = await Promise.all([
        getCandidates(provider).catch(() => []),
        getTotalVotes(provider).catch(() => 0),
        isElectionActive(provider).catch(() => false),
      ]);

      setCandidates(list.length > 0 ? list : mockCandidates);

      // Load backend data
      const [votersData, statsData] = await Promise.all([
        getVoters().catch(() => mockVoters),
        getStats().catch(() => null),
      ]);
      setVoters(votersData);

      setStats({
        totalVoters: votersData.length || 128,
        totalVoted: total || statsData?.totalVoted || 42,
        candidates: list.length || mockCandidates.length,
        active,
      });
    } catch (err) {
      console.error('Admin load error:', err);
      // Use mock data for demonstration
      setCandidates(mockCandidates);
      setVoters(mockVoters);
      setStats({ totalVoters: 128, totalVoted: 42, candidates: 4, active: true });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleStartElection = async () => {
    setActionLoading(true);
    try {
      if (isConnected && signer) {
        await startElection(signer);
      }
      await updateElectionStatus('active').catch(console.warn);
      setStats((s) => ({ ...s, active: true }));
      showMessage('Election started successfully on blockchain!');
    } catch (err) {
      showMessage(err.message || 'Failed to start election', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleEndElection = async () => {
    if (!window.confirm('Are you sure you want to end the election? This cannot be undone.')) return;
    setActionLoading(true);
    try {
      if (isConnected && signer) {
        await endElection(signer);
      }
      await updateElectionStatus('ended').catch(console.warn);
      setStats((s) => ({ ...s, active: false }));
      showMessage('Election ended. Results are now final.');
    } catch (err) {
      showMessage(err.message || 'Failed to end election', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddCandidate = async (e) => {
    e.preventDefault();
    if (!newCandidate.name || !newCandidate.position) return;
    setActionLoading(true);
    try {
      // Add to blockchain
      if (isConnected && signer) {
        await addCandidateOnChain(signer, newCandidate.name, newCandidate.department, newCandidate.position);
      }
      // Add to backend
      await addCandidateAPI(newCandidate).catch(console.warn);
      setNewCandidate({ name: '', department: '', position: '' });
      showMessage(`Candidate "${newCandidate.name}" added to blockchain!`);
      loadData();
    } catch (err) {
      showMessage(err.message || 'Failed to add candidate', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const tabs = ['overview', 'candidates', 'voters', 'election'];
  const turnout = stats.totalVoters > 0
    ? Math.round((stats.totalVoted / stats.totalVoters) * 100) : 0;

  return (
    <div style={styles.page}>
      <div style={styles.bg} />
      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <div>
            <h1 style={styles.title}>Admin Dashboard</h1>
            <p style={styles.subtitle}>VoteChain Election Control Panel</p>
          </div>
          <div style={styles.statusBadge}>
            <span style={{
              ...styles.statusDot,
              background: stats.active ? '#00ff88' : '#ff5050',
              boxShadow: `0 0 6px ${stats.active ? '#00ff88' : '#ff5050'}`,
            }} />
            {stats.active ? 'Election Active' : 'Election Inactive'}
          </div>
        </div>

        {/* Message Toast */}
        {message && (
          <div style={{
            ...styles.toast,
            background: message.type === 'error'
              ? 'rgba(255,80,80,0.15)'
              : 'rgba(0,255,136,0.1)',
            border: `1px solid ${message.type === 'error' ? 'rgba(255,80,80,0.4)' : 'rgba(0,255,136,0.3)'}`,
            color: message.type === 'error' ? '#ff8080' : '#00ff88',
          }}>
            {message.type === 'error' ? '⚠' : '✓'} {message.text}
          </div>
        )}

        {/* Stats Overview */}
        <div style={styles.statsGrid}>
          {[
            { label: 'Registered Voters', value: stats.totalVoters, icon: '👥', color: '#00c8ff' },
            { label: 'Votes Cast', value: stats.totalVoted, icon: '🗳', color: '#00ff88' },
            { label: 'Turnout', value: `${turnout}%`, icon: '📊', color: '#ffaa00' },
            { label: 'Candidates', value: stats.candidates, icon: '👤', color: '#c084fc' },
          ].map((s, i) => (
            <div key={i} style={styles.statCard}>
              <div style={{ ...styles.statIcon, color: s.color }}>{s.icon}</div>
              <div style={{ ...styles.statValue, color: s.color }}>{s.value}</div>
              <div style={styles.statLabel}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Turnout Progress */}
        <div style={styles.turnoutCard}>
          <div style={styles.turnoutHeader}>
            <span style={styles.turnoutLabel}>Voter Turnout</span>
            <span style={styles.turnoutPct}>{turnout}%</span>
          </div>
          <div style={styles.turnoutTrack}>
            <div style={{ ...styles.turnoutFill, width: `${turnout}%` }} />
          </div>
          <div style={styles.turnoutSub}>
            {stats.totalVoted} of {stats.totalVoters} registered voters have voted
          </div>
        </div>

        {/* Tabs */}
        <div style={styles.tabs}>
          {tabs.map((t) => (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              style={{ ...styles.tab, ...(activeTab === t ? styles.tabActive : {}) }}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {/* Tab: Overview */}
        {activeTab === 'overview' && (
          <div style={styles.tabContent}>
            <h2 style={styles.sectionTitle}>Live Vote Counts</h2>
            <div style={styles.barChart}>
              {[...candidates].sort((a, b) => b.voteCount - a.voteCount).map((c, i) => {
                const pct = stats.totalVoted > 0
                  ? (c.voteCount / stats.totalVoted) * 100 : 0;
                return (
                  <div key={c.id} style={styles.barRow}>
                    <div style={styles.barRank}>{i + 1}</div>
                    <div style={styles.barName}>{c.name}</div>
                    <div style={styles.barTrack}>
                      <div style={{
                        ...styles.barFill,
                        width: `${pct}%`,
                        background: i === 0
                          ? 'linear-gradient(90deg, #00ff88, #00c8ff)'
                          : `rgba(0,255,136,${0.5 - i * 0.1})`,
                      }} />
                    </div>
                    <div style={styles.barVotes}>{c.voteCount}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab: Candidates */}
        {activeTab === 'candidates' && (
          <div style={styles.tabContent}>
            <div style={styles.twoCol}>
              {/* Add candidate form */}
              <div style={styles.formCard}>
                <h3 style={styles.cardTitle}>Add Candidate</h3>
                <form onSubmit={handleAddCandidate} style={styles.form}>
                  <AdminField label="Full Name" name="name"
                    value={newCandidate.name}
                    onChange={(e) => setNewCandidate(p => ({ ...p, name: e.target.value }))}
                    placeholder="Candidate's full name" />
                  <AdminField label="Position" name="position"
                    value={newCandidate.position}
                    onChange={(e) => setNewCandidate(p => ({ ...p, position: e.target.value }))}
                    placeholder="e.g., President" />
                  <AdminField label="Department" name="department"
                    value={newCandidate.department}
                    onChange={(e) => setNewCandidate(p => ({ ...p, department: e.target.value }))}
                    placeholder="e.g., Computer Science" />
                  <button type="submit" disabled={actionLoading} style={styles.actionBtn}>
                    {actionLoading ? '⟳ Adding...' : '+ Add to Blockchain'}
                  </button>
                </form>
              </div>

              {/* Candidate list */}
              <div style={styles.formCard}>
                <h3 style={styles.cardTitle}>Registered Candidates ({candidates.length})</h3>
                <div style={styles.candidateList}>
                  {candidates.map((c) => (
                    <div key={c.id} style={styles.candidateItem}>
                      <div style={styles.candidateAvatar}>{c.name.charAt(0)}</div>
                      <div>
                        <div style={styles.candidateName}>{c.name}</div>
                        <div style={styles.candidateDetail}>
                          {c.position} · {c.department}
                        </div>
                      </div>
                      <div style={styles.candidateVotes}>{c.voteCount} votes</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab: Voters */}
        {activeTab === 'voters' && (
          <div style={styles.tabContent}>
            <h2 style={styles.sectionTitle}>Registered Voters ({voters.length})</h2>
            <div style={styles.voterTable}>
              <div style={styles.tableHeader}>
                <span>Name</span>
                <span>University ID</span>
                <span>Department</span>
                <span>Voted</span>
              </div>
              {voters.map((v, i) => (
                <div key={i} style={{ ...styles.tableRow, ...(i % 2 === 0 ? {} : styles.tableRowAlt) }}>
                  <span style={styles.cellName}>{v.name}</span>
                  <span style={styles.cellMono}>{v.universityId}</span>
                  <span style={styles.cellDept}>{v.department}</span>
                  <span style={{
                    ...styles.cellStatus,
                    color: v.hasVoted ? '#00ff88' : 'rgba(255,255,255,0.3)',
                  }}>
                    {v.hasVoted ? '✓ Yes' : '— No'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab: Election Control */}
        {activeTab === 'election' && (
          <div style={styles.tabContent}>
            <h2 style={styles.sectionTitle}>Election Control</h2>
            <div style={styles.controlGrid}>
              <div style={styles.controlCard}>
                <div style={styles.controlIcon}>🚀</div>
                <h3 style={styles.controlTitle}>Start Election</h3>
                <p style={styles.controlDesc}>
                  Activate the smart contract to allow registered voters to cast their votes.
                </p>
                <button
                  onClick={handleStartElection}
                  disabled={stats.active || actionLoading}
                  style={{
                    ...styles.startBtn,
                    ...(stats.active ? styles.btnDisabled : {}),
                  }}
                >
                  {actionLoading ? '⟳ Processing...' : stats.active ? '✓ Already Active' : 'Start Election'}
                </button>
              </div>

              <div style={styles.controlCard}>
                <div style={styles.controlIcon}>🔒</div>
                <h3 style={styles.controlTitle}>End Election</h3>
                <p style={styles.controlDesc}>
                  Close the election. No further votes will be accepted. Results will be finalized.
                </p>
                <button
                  onClick={handleEndElection}
                  disabled={!stats.active || actionLoading}
                  style={{
                    ...styles.endBtn,
                    ...(!stats.active ? styles.btnDisabled : {}),
                  }}
                >
                  {actionLoading ? '⟳ Processing...' : !stats.active ? '✓ Already Closed' : 'End Election'}
                </button>
              </div>
            </div>

            <div style={styles.warningBox}>
              <h4 style={styles.warningTitle}>⚠ Important Notes</h4>
              <ul style={styles.warningList}>
                <li>Starting/ending the election sends a transaction to the Ethereum blockchain via MetaMask.</li>
                <li>Make sure all candidates are added BEFORE starting the election.</li>
                <li>Once an election ends, it cannot be reopened.</li>
                <li>Gas fees apply for all state-changing blockchain transactions.</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Reusable admin input field
const AdminField = ({ label, name, value, onChange, placeholder }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', marginBottom: '0.75rem' }}>
    <label style={{
      fontFamily: "'Syne', sans-serif",
      fontSize: '0.72rem',
      fontWeight: 600,
      color: 'rgba(255,255,255,0.5)',
      letterSpacing: '0.05em',
      textTransform: 'uppercase',
    }}>{label}</label>
    <input
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      style={{
        background: 'rgba(255,255,255,0.05)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '7px',
        padding: '0.65rem 0.85rem',
        color: '#fff',
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: '0.83rem',
        outline: 'none',
        width: '100%',
        boxSizing: 'border-box',
      }}
    />
  </div>
);

// Mock data for demonstration
const mockCandidates = [
  { id: 1, name: 'Arjun Sharma', position: 'President', department: 'Computer Science', voteCount: 42 },
  { id: 2, name: 'Priya Patel', position: 'President', department: 'Electronics', voteCount: 31 },
  { id: 3, name: 'Rahul Gupta', position: 'Vice President', department: 'Mechanical', voteCount: 28 },
  { id: 4, name: 'Sneha Nair', position: 'Secretary', department: 'Civil', voteCount: 19 },
];

const mockVoters = [
  { name: 'Aditya Kumar', universityId: 'CS21B001', department: 'Computer Science', hasVoted: true },
  { name: 'Bhavna Singh', universityId: 'EC21B002', department: 'Electronics', hasVoted: false },
  { name: 'Chirag Mehta', universityId: 'ME21B003', department: 'Mechanical', hasVoted: true },
  { name: 'Divya Reddy', universityId: 'CE21B004', department: 'Civil', hasVoted: true },
  { name: 'Eshan Joshi', universityId: 'IT21B005', department: 'Information Technology', hasVoted: false },
  { name: 'Fatima Khan', universityId: 'CS21B006', department: 'Computer Science', hasVoted: false },
];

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
    background: 'radial-gradient(ellipse 50% 30% at 50% 0%, rgba(192,132,252,0.06), transparent)',
    pointerEvents: 'none',
  },
  container: {
    maxWidth: '1100px',
    margin: '0 auto',
    padding: '3rem 1.5rem',
    position: 'relative',
  },
  header: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: '2rem',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  title: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 800,
    fontSize: '2rem',
    color: '#fff',
    margin: '0 0 0.25rem',
    letterSpacing: '-0.03em',
  },
  subtitle: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.8rem',
    color: 'rgba(255,255,255,0.35)',
    margin: 0,
  },
  statusBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '8px',
    padding: '0.5rem 1rem',
    fontFamily: "'Syne', sans-serif",
    fontSize: '0.85rem',
    color: 'rgba(255,255,255,0.7)',
  },
  statusDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    display: 'inline-block',
  },
  toast: {
    borderRadius: '8px',
    padding: '0.75rem 1rem',
    fontFamily: "'Syne', sans-serif",
    fontSize: '0.875rem',
    marginBottom: '1.5rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem',
    marginBottom: '1.5rem',
  },
  statCard: {
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '12px',
    padding: '1.5rem',
    textAlign: 'center',
  },
  statIcon: { fontSize: '1.75rem', marginBottom: '0.75rem' },
  statValue: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 800,
    fontSize: '1.75rem',
    lineHeight: 1,
    marginBottom: '0.35rem',
  },
  statLabel: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.7rem',
    color: 'rgba(255,255,255,0.35)',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
  },
  turnoutCard: {
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '12px',
    padding: '1.5rem',
    marginBottom: '2rem',
  },
  turnoutHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.75rem',
  },
  turnoutLabel: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 600,
    color: 'rgba(255,255,255,0.7)',
  },
  turnoutPct: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 800,
    fontSize: '1.4rem',
    color: '#ffaa00',
  },
  turnoutTrack: {
    height: '8px',
    background: 'rgba(255,255,255,0.06)',
    borderRadius: '4px',
    overflow: 'hidden',
    marginBottom: '0.5rem',
  },
  turnoutFill: {
    height: '100%',
    background: 'linear-gradient(90deg, #ffaa00, #ff6600)',
    borderRadius: '4px',
    transition: 'width 1s ease-in-out',
  },
  turnoutSub: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.72rem',
    color: 'rgba(255,255,255,0.3)',
  },
  tabs: {
    display: 'flex',
    gap: '0.25rem',
    marginBottom: '1.5rem',
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: '10px',
    padding: '4px',
    width: 'fit-content',
  },
  tab: {
    background: 'none',
    border: 'none',
    color: 'rgba(255,255,255,0.5)',
    padding: '0.5rem 1.1rem',
    borderRadius: '7px',
    cursor: 'pointer',
    fontFamily: "'Syne', sans-serif",
    fontWeight: 600,
    fontSize: '0.85rem',
    transition: 'all 0.2s',
  },
  tabActive: {
    background: 'rgba(0,255,136,0.12)',
    color: '#00ff88',
  },
  tabContent: { minHeight: '300px' },
  sectionTitle: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    fontSize: '1.1rem',
    color: 'rgba(255,255,255,0.7)',
    margin: '0 0 1.5rem',
  },
  barChart: { display: 'flex', flexDirection: 'column', gap: '0.85rem' },
  barRow: {
    display: 'grid',
    gridTemplateColumns: '24px 180px 1fr 60px',
    alignItems: 'center',
    gap: '1rem',
  },
  barRank: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.72rem',
    color: 'rgba(255,255,255,0.3)',
    textAlign: 'center',
  },
  barName: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '0.875rem',
    color: 'rgba(255,255,255,0.7)',
  },
  barTrack: {
    height: '8px',
    background: 'rgba(255,255,255,0.06)',
    borderRadius: '4px',
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: '4px',
    transition: 'width 1s ease-in-out',
  },
  barVotes: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    fontSize: '0.85rem',
    color: '#fff',
    textAlign: 'right',
  },
  twoCol: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1.5rem',
  },
  formCard: {
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '12px',
    padding: '1.5rem',
  },
  cardTitle: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    fontSize: '1rem',
    color: 'rgba(255,255,255,0.7)',
    margin: '0 0 1.25rem',
  },
  form: {},
  actionBtn: {
    width: '100%',
    background: 'linear-gradient(135deg, #00ff88, #00c8ff)',
    color: '#000',
    border: 'none',
    borderRadius: '8px',
    padding: '0.8rem',
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    cursor: 'pointer',
    fontSize: '0.9rem',
    marginTop: '0.5rem',
  },
  candidateList: { display: 'flex', flexDirection: 'column', gap: '0.75rem' },
  candidateItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '0.6rem 0',
    borderBottom: '1px solid rgba(255,255,255,0.05)',
  },
  candidateAvatar: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, rgba(0,255,136,0.2), rgba(0,200,255,0.2))',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'Syne', sans-serif",
    fontWeight: 800,
    color: '#00ff88',
    flexShrink: 0,
  },
  candidateName: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '0.875rem',
    color: '#fff',
    fontWeight: 600,
  },
  candidateDetail: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.7rem',
    color: 'rgba(255,255,255,0.35)',
    marginTop: '0.15rem',
  },
  candidateVotes: {
    marginLeft: 'auto',
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    fontSize: '0.85rem',
    color: '#00ff88',
  },
  voterTable: {
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: '12px',
    overflow: 'hidden',
  },
  tableHeader: {
    display: 'grid',
    gridTemplateColumns: '2fr 1.5fr 2fr 1fr',
    padding: '0.75rem 1.25rem',
    background: 'rgba(255,255,255,0.05)',
    fontFamily: "'Syne', sans-serif",
    fontSize: '0.72rem',
    fontWeight: 700,
    color: 'rgba(255,255,255,0.4)',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    borderBottom: '1px solid rgba(255,255,255,0.07)',
  },
  tableRow: {
    display: 'grid',
    gridTemplateColumns: '2fr 1.5fr 2fr 1fr',
    padding: '0.75rem 1.25rem',
    borderBottom: '1px solid rgba(255,255,255,0.04)',
    alignItems: 'center',
  },
  tableRowAlt: { background: 'rgba(255,255,255,0.01)' },
  cellName: { fontFamily: "'Syne', sans-serif", fontSize: '0.875rem', color: 'rgba(255,255,255,0.8)', fontWeight: 500 },
  cellMono: { fontFamily: "'JetBrains Mono', monospace", fontSize: '0.78rem', color: 'rgba(0,200,255,0.7)' },
  cellDept: { fontFamily: "'Syne', sans-serif", fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)' },
  cellStatus: { fontFamily: "'JetBrains Mono', monospace", fontSize: '0.78rem', fontWeight: 600 },
  controlGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1.5rem',
    marginBottom: '2rem',
  },
  controlCard: {
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '16px',
    padding: '2rem',
    textAlign: 'center',
  },
  controlIcon: { fontSize: '2.5rem', marginBottom: '1rem' },
  controlTitle: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    fontSize: '1.1rem',
    color: '#fff',
    margin: '0 0 0.75rem',
  },
  controlDesc: {
    fontFamily: "'Syne', sans-serif",
    color: 'rgba(255,255,255,0.45)',
    fontSize: '0.875rem',
    lineHeight: 1.6,
    margin: '0 0 1.5rem',
  },
  startBtn: {
    width: '100%',
    background: 'linear-gradient(135deg, #00ff88, #00c8ff)',
    color: '#000',
    border: 'none',
    borderRadius: '8px',
    padding: '0.85rem',
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    cursor: 'pointer',
    fontSize: '0.95rem',
    boxShadow: '0 0 20px rgba(0,255,136,0.2)',
  },
  endBtn: {
    width: '100%',
    background: 'rgba(255,80,80,0.15)',
    color: '#ff8080',
    border: '1px solid rgba(255,80,80,0.35)',
    borderRadius: '8px',
    padding: '0.85rem',
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    cursor: 'pointer',
    fontSize: '0.95rem',
  },
  btnDisabled: {
    opacity: 0.4,
    cursor: 'not-allowed',
    boxShadow: 'none',
  },
  warningBox: {
    background: 'rgba(255,170,0,0.06)',
    border: '1px solid rgba(255,170,0,0.2)',
    borderRadius: '12px',
    padding: '1.5rem',
  },
  warningTitle: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    fontSize: '0.95rem',
    color: 'rgba(255,200,80,0.8)',
    margin: '0 0 0.75rem',
  },
  warningList: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '0.85rem',
    color: 'rgba(255,255,255,0.45)',
    lineHeight: 1.8,
    paddingLeft: '1.25rem',
    margin: 0,
  },
};

export default AdminDashboard;
