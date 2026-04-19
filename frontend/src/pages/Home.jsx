// ============================================================
// Home.jsx — Landing page for VoteChain
// ============================================================
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useWallet } from '../context/WalletContext';
import WalletConnect from '../components/WalletConnect';

const Home = () => {
  const { isAuthenticated } = useAuth();
  const { isConnected } = useWallet();

  const features = [
    {
      icon: '⛓',
      title: 'Blockchain Secured',
      desc: 'Every vote is recorded on the Ethereum blockchain — immutable, transparent, tamper-proof.',
    },
    {
      icon: '🦊',
      title: 'MetaMask Integration',
      desc: 'Your wallet is your identity. No passwords needed to cast your vote on-chain.',
    },
    {
      icon: '🏛',
      title: 'University Verified',
      desc: 'Only registered students with valid University IDs can participate in elections.',
    },
    {
      icon: '📊',
      title: 'Live Results',
      desc: 'Real-time vote counts fetched directly from the smart contract. No delays, no manipulation.',
    },
  ];

  const steps = [
    { step: '01', title: 'Register', desc: 'Create your account with your University ID and wallet address.' },
    { step: '02', title: 'Connect Wallet', desc: 'Link your MetaMask wallet to authenticate on the blockchain.' },
    { step: '03', title: 'Cast Vote', desc: 'Select your candidate and confirm the transaction via MetaMask.' },
    { step: '04', title: 'Verify', desc: 'Your vote is permanently recorded on Ethereum. Check results live.' },
  ];

  return (
    <div style={styles.page}>
      {/* ── Hero Section ── */}
      <section style={styles.hero}>
        <div style={styles.heroBg} />
        <div style={styles.heroGrid} />

        <div style={styles.heroContent}>
          <div style={styles.badge}>
            <span style={styles.badgeDot} />
            <span>Ethereum Sepolia Testnet</span>
          </div>

          <h1 style={styles.heroTitle}>
            Decentralized<br />
            <span style={styles.heroAccent}>University Elections</span>
          </h1>

          <p style={styles.heroSub}>
            Cast your vote with cryptographic certainty. Built on Ethereum, powered by MetaMask.
            Every ballot counts — and none can be altered.
          </p>

          <div style={styles.heroCta}>
            {!isAuthenticated ? (
              <>
                <Link to="/register" style={styles.ctaPrimary}>
                  Get Started →
                </Link>
                <Link to="/results" style={styles.ctaSecondary}>
                  View Results
                </Link>
              </>
            ) : (
              <>
                <Link to="/vote" style={styles.ctaPrimary}>
                  Cast Your Vote →
                </Link>
                <Link to="/results" style={styles.ctaSecondary}>
                  Live Results
                </Link>
              </>
            )}
          </div>

          {!isConnected && (
            <div style={styles.walletPrompt}>
              <WalletConnect />
            </div>
          )}
        </div>

        {/* Blockchain visual */}
        <div style={styles.heroVisual}>
          {[...Array(5)].map((_, i) => (
            <div key={i} style={{ ...styles.block, animationDelay: `${i * 0.3}s` }}>
              <div style={styles.blockHash}>
                {`0x${Math.random().toString(16).slice(2, 10).toUpperCase()}`}
              </div>
              <div style={styles.blockLabel}>Block #{1000 + i}</div>
            </div>
          ))}
          <div style={styles.chain}>⋯⋯⋯⋯⋯⋯⋯⋯⋯⋯⋯⋯⋯⋯</div>
        </div>
      </section>

      {/* ── Features ── */}
      <section style={styles.section}>
        <div style={styles.container}>
          <h2 style={styles.sectionTitle}>Why VoteChain?</h2>
          <div style={styles.featuresGrid}>
            {features.map((f, i) => (
              <div key={i} style={styles.featureCard}>
                <div style={styles.featureIcon}>{f.icon}</div>
                <h3 style={styles.featureTitle}>{f.title}</h3>
                <p style={styles.featureDesc}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section style={{ ...styles.section, background: 'rgba(0,255,136,0.02)' }}>
        <div style={styles.container}>
          <h2 style={styles.sectionTitle}>How It Works</h2>
          <div style={styles.stepsGrid}>
            {steps.map((s, i) => (
              <div key={i} style={styles.step}>
                <div style={styles.stepNumber}>{s.step}</div>
                <h3 style={styles.stepTitle}>{s.title}</h3>
                <p style={styles.stepDesc}>{s.desc}</p>
                {i < steps.length - 1 && <div style={styles.stepArrow}>→</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Section ── */}
      <section style={styles.ctaSection}>
        <div style={styles.container}>
          <div style={styles.ctaBox}>
            <div style={styles.ctaBg} />
            <h2 style={styles.ctaTitle}>Ready to vote?</h2>
            <p style={styles.ctaText}>
              Register now with your University ID to participate in this semester's elections.
            </p>
            <Link to="/register" style={styles.ctaPrimary}>
              Register as Voter →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

const styles = {
  page: {
    minHeight: '100vh',
    background: '#08081a',
    color: '#fff',
    paddingTop: '64px',
  },
  hero: {
    position: 'relative',
    minHeight: '90vh',
    display: 'flex',
    alignItems: 'center',
    padding: '4rem 2rem',
    overflow: 'hidden',
  },
  heroBg: {
    position: 'absolute',
    inset: 0,
    background: 'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(0,255,136,0.15), transparent)',
    pointerEvents: 'none',
  },
  heroGrid: {
    position: 'absolute',
    inset: 0,
    backgroundImage: `
      linear-gradient(rgba(0,255,136,0.03) 1px, transparent 1px),
      linear-gradient(90deg, rgba(0,255,136,0.03) 1px, transparent 1px)
    `,
    backgroundSize: '60px 60px',
    pointerEvents: 'none',
  },
  heroContent: {
    position: 'relative',
    maxWidth: '600px',
    zIndex: 1,
  },
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.5rem',
    background: 'rgba(0,255,136,0.1)',
    border: '1px solid rgba(0,255,136,0.3)',
    borderRadius: '20px',
    padding: '0.35rem 1rem',
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.75rem',
    color: '#00ff88',
    marginBottom: '2rem',
    letterSpacing: '0.05em',
  },
  badgeDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    background: '#00ff88',
    boxShadow: '0 0 6px #00ff88',
    display: 'inline-block',
  },
  heroTitle: {
    fontFamily: "'Syne', sans-serif",
    fontSize: 'clamp(2.5rem, 6vw, 4.5rem)',
    fontWeight: 800,
    lineHeight: 1.05,
    margin: '0 0 1.5rem',
    letterSpacing: '-0.03em',
    color: '#fff',
  },
  heroAccent: {
    background: 'linear-gradient(135deg, #00ff88, #00c8ff)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  heroSub: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '1.1rem',
    color: 'rgba(255,255,255,0.55)',
    lineHeight: 1.7,
    maxWidth: '480px',
    marginBottom: '2.5rem',
  },
  heroCta: {
    display: 'flex',
    gap: '1rem',
    flexWrap: 'wrap',
  },
  ctaPrimary: {
    background: 'linear-gradient(135deg, #00ff88, #00c8ff)',
    color: '#000',
    textDecoration: 'none',
    padding: '0.85rem 2rem',
    borderRadius: '10px',
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    fontSize: '1rem',
    transition: 'all 0.2s',
    boxShadow: '0 0 24px rgba(0,255,136,0.3)',
  },
  ctaSecondary: {
    background: 'rgba(255,255,255,0.05)',
    color: '#fff',
    textDecoration: 'none',
    padding: '0.85rem 2rem',
    borderRadius: '10px',
    fontFamily: "'Syne', sans-serif",
    fontWeight: 600,
    fontSize: '1rem',
    border: '1px solid rgba(255,255,255,0.15)',
    transition: 'all 0.2s',
  },
  walletPrompt: {
    marginTop: '2rem',
  },
  heroVisual: {
    position: 'absolute',
    right: '5%',
    top: '50%',
    transform: 'translateY(-50%)',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    opacity: 0.6,
  },
  block: {
    background: 'rgba(0,255,136,0.05)',
    border: '1px solid rgba(0,255,136,0.2)',
    borderRadius: '8px',
    padding: '0.75rem 1.25rem',
    minWidth: '200px',
    animation: 'float 3s ease-in-out infinite',
  },
  blockHash: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.7rem',
    color: '#00ff88',
    letterSpacing: '0.05em',
  },
  blockLabel: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '0.65rem',
    color: 'rgba(255,255,255,0.3)',
    marginTop: '0.25rem',
  },
  chain: {
    textAlign: 'center',
    color: 'rgba(0,255,136,0.3)',
    fontFamily: "'JetBrains Mono', monospace",
    letterSpacing: '0.1em',
  },
  section: {
    padding: '5rem 2rem',
  },
  container: {
    maxWidth: '1100px',
    margin: '0 auto',
  },
  sectionTitle: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 800,
    fontSize: 'clamp(1.75rem, 4vw, 2.5rem)',
    textAlign: 'center',
    marginBottom: '3rem',
    letterSpacing: '-0.02em',
    color: '#fff',
  },
  featuresGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '1.5rem',
  },
  featureCard: {
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '16px',
    padding: '2rem',
    transition: 'all 0.3s',
  },
  featureIcon: {
    fontSize: '2rem',
    marginBottom: '1rem',
  },
  featureTitle: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    fontSize: '1.1rem',
    color: '#fff',
    margin: '0 0 0.75rem',
  },
  featureDesc: {
    fontFamily: "'Syne', sans-serif",
    color: 'rgba(255,255,255,0.5)',
    fontSize: '0.9rem',
    lineHeight: 1.6,
    margin: 0,
  },
  stepsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '2rem',
    position: 'relative',
  },
  step: {
    position: 'relative',
    textAlign: 'center',
    padding: '1.5rem',
  },
  stepNumber: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 800,
    fontSize: '2.5rem',
    color: 'rgba(0,255,136,0.2)',
    letterSpacing: '-0.05em',
    lineHeight: 1,
    marginBottom: '0.75rem',
  },
  stepTitle: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    fontSize: '1.1rem',
    color: '#fff',
    margin: '0 0 0.5rem',
  },
  stepDesc: {
    fontFamily: "'Syne', sans-serif",
    color: 'rgba(255,255,255,0.5)',
    fontSize: '0.85rem',
    lineHeight: 1.6,
    margin: 0,
  },
  stepArrow: {
    position: 'absolute',
    right: '-1rem',
    top: '40%',
    color: 'rgba(0,255,136,0.3)',
    fontSize: '1.5rem',
  },
  ctaSection: {
    padding: '5rem 2rem',
  },
  ctaBox: {
    position: 'relative',
    background: 'rgba(0,255,136,0.05)',
    border: '1px solid rgba(0,255,136,0.2)',
    borderRadius: '24px',
    padding: '4rem',
    textAlign: 'center',
    overflow: 'hidden',
  },
  ctaBg: {
    position: 'absolute',
    inset: 0,
    background: 'radial-gradient(ellipse 60% 60% at 50% 50%, rgba(0,255,136,0.08), transparent)',
    pointerEvents: 'none',
  },
  ctaTitle: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 800,
    fontSize: 'clamp(1.75rem, 4vw, 2.5rem)',
    margin: '0 0 1rem',
    color: '#fff',
    letterSpacing: '-0.02em',
    position: 'relative',
  },
  ctaText: {
    fontFamily: "'Syne', sans-serif",
    color: 'rgba(255,255,255,0.55)',
    fontSize: '1rem',
    marginBottom: '2rem',
    position: 'relative',
  },
};

export default Home;
