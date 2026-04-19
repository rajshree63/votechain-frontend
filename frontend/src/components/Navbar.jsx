// ============================================================
// Navbar.jsx — Top navigation with wallet status & auth links
// ============================================================
import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useWallet } from '../context/WalletContext';
import WalletConnect from './WalletConnect';

const Navbar = () => {
  const { isAuthenticated, isAdmin, logout, user } = useAuth();
  const { isConnected } = useWallet();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/vote', label: 'Vote', auth: true },
    { to: '/results', label: 'Results' },
    ...(isAdmin ? [{ to: '/admin', label: 'Admin' }] : []),
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav style={styles.nav}>
      <div style={styles.container}>
        {/* Logo */}
        <Link to="/" style={styles.logo}>
          <span style={styles.logoIcon}>⬡</span>
          <span>Vote<span style={styles.logoAccent}>Chain</span></span>
        </Link>

        {/* Desktop Links */}
        <div style={styles.links}>
          {navLinks.map((link) =>
            !link.auth || isAuthenticated ? (
              <Link
                key={link.to}
                to={link.to}
                style={{
                  ...styles.link,
                  ...(isActive(link.to) ? styles.linkActive : {}),
                }}
              >
                {link.label}
              </Link>
            ) : null
          )}
        </div>

        {/* Right side: wallet + auth */}
        <div style={styles.right}>
          <WalletConnect compact />
          {isAuthenticated ? (
            <div style={styles.userMenu}>
              <span style={styles.userBadge}>{user?.name?.split(' ')[0]}</span>
              <button onClick={handleLogout} style={styles.logoutBtn}>
                Logout
              </button>
            </div>
          ) : (
            <div style={styles.authBtns}>
              <Link to="/login" style={styles.loginBtn}>Login</Link>
              <Link to="/register" style={styles.registerBtn}>Register</Link>
            </div>
          )}

          {/* Hamburger */}
          <button
            style={styles.hamburger}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div style={styles.mobileMenu}>
          {navLinks.map((link) =>
            !link.auth || isAuthenticated ? (
              <Link
                key={link.to}
                to={link.to}
                style={styles.mobileLink}
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </Link>
            ) : null
          )}
          {!isAuthenticated && (
            <>
              <Link to="/login" style={styles.mobileLink} onClick={() => setMenuOpen(false)}>Login</Link>
              <Link to="/register" style={styles.mobileLink} onClick={() => setMenuOpen(false)}>Register</Link>
            </>
          )}
          {isAuthenticated && (
            <button onClick={handleLogout} style={{ ...styles.mobileLink, background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}>
              Logout
            </button>
          )}
        </div>
      )}
    </nav>
  );
};

const styles = {
  nav: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    background: 'rgba(8, 8, 20, 0.85)',
    backdropFilter: 'blur(20px)',
    borderBottom: '1px solid rgba(0, 255, 136, 0.15)',
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 1.5rem',
    height: '64px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '1rem',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    textDecoration: 'none',
    color: '#fff',
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    fontSize: '1.2rem',
    letterSpacing: '-0.02em',
    whiteSpace: 'nowrap',
  },
  logoIcon: { color: '#00ff88', fontSize: '1.4rem' },
  logoAccent: { color: '#00ff88' },
  links: {
    display: 'flex',
    gap: '0.25rem',
    flex: 1,
    justifyContent: 'center',
  },
  link: {
    color: 'rgba(255,255,255,0.6)',
    textDecoration: 'none',
    padding: '0.4rem 0.8rem',
    borderRadius: '6px',
    fontFamily: "'Syne', sans-serif",
    fontSize: '0.875rem',
    fontWeight: 500,
    transition: 'all 0.2s',
    letterSpacing: '0.02em',
  },
  linkActive: {
    color: '#00ff88',
    background: 'rgba(0, 255, 136, 0.1)',
  },
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  userMenu: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  userBadge: {
    background: 'rgba(0, 255, 136, 0.15)',
    color: '#00ff88',
    padding: '0.25rem 0.75rem',
    borderRadius: '20px',
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.8rem',
    border: '1px solid rgba(0,255,136,0.3)',
  },
  logoutBtn: {
    background: 'none',
    border: '1px solid rgba(255,80,80,0.4)',
    color: 'rgba(255,120,120,0.8)',
    padding: '0.25rem 0.75rem',
    borderRadius: '6px',
    cursor: 'pointer',
    fontFamily: "'Syne', sans-serif",
    fontSize: '0.8rem',
    transition: 'all 0.2s',
  },
  authBtns: {
    display: 'flex',
    gap: '0.5rem',
  },
  loginBtn: {
    color: 'rgba(255,255,255,0.7)',
    textDecoration: 'none',
    padding: '0.35rem 0.85rem',
    borderRadius: '6px',
    fontFamily: "'Syne', sans-serif",
    fontSize: '0.85rem',
    border: '1px solid rgba(255,255,255,0.15)',
    transition: 'all 0.2s',
  },
  registerBtn: {
    color: '#000',
    background: '#00ff88',
    textDecoration: 'none',
    padding: '0.35rem 0.85rem',
    borderRadius: '6px',
    fontFamily: "'Syne', sans-serif",
    fontSize: '0.85rem',
    fontWeight: 600,
    transition: 'all 0.2s',
  },
  hamburger: {
    display: 'none',
    background: 'none',
    border: 'none',
    color: '#fff',
    fontSize: '1.2rem',
    cursor: 'pointer',
    padding: '0.25rem',
    '@media (max-width: 768px)': { display: 'block' },
  },
  mobileMenu: {
    display: 'flex',
    flexDirection: 'column',
    padding: '1rem 1.5rem',
    borderTop: '1px solid rgba(0, 255, 136, 0.1)',
    background: 'rgba(8, 8, 20, 0.98)',
  },
  mobileLink: {
    color: 'rgba(255,255,255,0.8)',
    textDecoration: 'none',
    padding: '0.75rem 0',
    borderBottom: '1px solid rgba(255,255,255,0.05)',
    fontFamily: "'Syne', sans-serif",
    fontSize: '1rem',
  },
};

export default Navbar;
