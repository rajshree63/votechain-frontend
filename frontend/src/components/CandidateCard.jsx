// ============================================================
// CandidateCard.jsx — Displays a single candidate's info
// Props: candidate, selected, onSelect, disabled, showVotes
// ============================================================
const CandidateCard = ({ candidate, selected, onSelect, disabled, showVotes, totalVotes }) => {
  const percentage = totalVotes > 0
    ? Math.round((candidate.voteCount / totalVotes) * 100)
    : 0;

  return (
    <div
      onClick={() => !disabled && onSelect?.(candidate.id)}
      style={{
        ...styles.card,
        ...(selected ? styles.cardSelected : {}),
        ...(disabled ? styles.cardDisabled : styles.cardHover),
      }}
    >
      {/* Selection indicator */}
      <div style={{ ...styles.selectCircle, ...(selected ? styles.selectCircleActive : {}) }}>
        {selected && <div style={styles.selectDot} />}
      </div>

      {/* Avatar */}
      <div style={{
        ...styles.avatar,
        background: selected
          ? 'linear-gradient(135deg, #00ff88, #00c8ff)'
          : 'linear-gradient(135deg, rgba(0,255,136,0.2), rgba(0,200,255,0.2))',
      }}>
        <span style={styles.avatarInitial}>
          {candidate.name.charAt(0).toUpperCase()}
        </span>
      </div>

      {/* Info */}
      <div style={styles.info}>
        <h3 style={{ ...styles.name, ...(selected ? styles.nameActive : {}) }}>
          {candidate.name}
        </h3>
        <p style={styles.position}>{candidate.position}</p>
        <p style={styles.department}>{candidate.department}</p>
      </div>

      {/* Vote stats (results page) */}
      {showVotes && (
        <div style={styles.stats}>
          <div style={styles.voteCount}>{candidate.voteCount}</div>
          <div style={styles.voteLabel}>votes</div>
          <div style={styles.barBg}>
            <div
              style={{
                ...styles.barFill,
                width: `${percentage}%`,
                background: selected
                  ? 'linear-gradient(90deg, #00ff88, #00c8ff)'
                  : 'rgba(0,255,136,0.5)',
              }}
            />
          </div>
          <div style={styles.percentage}>{percentage}%</div>
        </div>
      )}

      {/* Selected badge */}
      {selected && !showVotes && (
        <div style={styles.selectedBadge}>Selected ✓</div>
      )}

      {/* Glow effect when selected */}
      {selected && <div style={styles.glow} />}
    </div>
  );
};

const styles = {
  card: {
    position: 'relative',
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '16px',
    padding: '1.5rem',
    cursor: 'pointer',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.75rem',
    overflow: 'hidden',
    userSelect: 'none',
  },
  cardSelected: {
    border: '1px solid rgba(0, 255, 136, 0.5)',
    background: 'rgba(0, 255, 136, 0.05)',
    transform: 'translateY(-3px)',
    boxShadow: '0 8px 32px rgba(0, 255, 136, 0.15)',
  },
  cardDisabled: {
    cursor: 'default',
    opacity: 0.9,
  },
  cardHover: {
    cursor: 'pointer',
  },
  selectCircle: {
    position: 'absolute',
    top: '1rem',
    right: '1rem',
    width: '20px',
    height: '20px',
    borderRadius: '50%',
    border: '2px solid rgba(255,255,255,0.2)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s',
  },
  selectCircleActive: {
    border: '2px solid #00ff88',
    background: 'rgba(0,255,136,0.2)',
  },
  selectDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    background: '#00ff88',
  },
  avatar: {
    width: '72px',
    height: '72px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.3s',
  },
  avatarInitial: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 800,
    fontSize: '1.75rem',
    color: '#fff',
  },
  info: {
    textAlign: 'center',
  },
  name: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    fontSize: '1.05rem',
    color: 'rgba(255,255,255,0.85)',
    margin: '0 0 0.25rem',
    transition: 'color 0.2s',
  },
  nameActive: { color: '#00ff88' },
  position: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.75rem',
    color: '#00ff88',
    margin: '0 0 0.2rem',
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
  },
  department: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '0.8rem',
    color: 'rgba(255,255,255,0.4)',
    margin: 0,
  },
  stats: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.35rem',
    marginTop: '0.5rem',
  },
  voteCount: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '1.75rem',
    fontWeight: 800,
    color: '#fff',
    lineHeight: 1,
  },
  voteLabel: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.7rem',
    color: 'rgba(255,255,255,0.4)',
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
  },
  barBg: {
    width: '100%',
    height: '4px',
    background: 'rgba(255,255,255,0.08)',
    borderRadius: '2px',
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: '2px',
    transition: 'width 1s cubic-bezier(0.4, 0, 0.2, 1)',
  },
  percentage: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.75rem',
    color: 'rgba(255,255,255,0.5)',
  },
  selectedBadge: {
    background: 'rgba(0,255,136,0.15)',
    color: '#00ff88',
    padding: '0.2rem 0.6rem',
    borderRadius: '20px',
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.7rem',
    border: '1px solid rgba(0,255,136,0.3)',
  },
  glow: {
    position: 'absolute',
    inset: 0,
    borderRadius: '16px',
    background: 'radial-gradient(circle at 50% 0%, rgba(0,255,136,0.08) 0%, transparent 60%)',
    pointerEvents: 'none',
  },
};

export default CandidateCard;
