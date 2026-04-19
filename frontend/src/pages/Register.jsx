// ============================================================
// Register.jsx — Student registration with wallet linking
// ============================================================
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useWallet } from '../context/WalletContext';
import WalletConnect from '../components/WalletConnect';

const Register = () => {
  const { register, authError, setAuthError } = useAuth();
  const { address, isConnected } = useWallet();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    universityId: '',
    email: '',
    password: '',
    confirmPassword: '',
    walletAddress: address || '',
    department: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Sync wallet address from context
  const effectiveWallet = address || form.walletAddress;

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setFieldErrors((prev) => ({ ...prev, [e.target.name]: '' }));
    setAuthError(null);
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Full name is required';
    if (!form.universityId.trim()) errs.universityId = 'University ID is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Valid email required';
    if (form.password.length < 6) errs.password = 'Password must be at least 6 characters';
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    if (!effectiveWallet) errs.walletAddress = 'Please connect your MetaMask wallet';
    if (!form.department) errs.department = 'Department is required';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }

    setIsLoading(true);
    try {
      await register({ ...form, walletAddress: effectiveWallet });
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2500);
    } catch {
      // Error from AuthContext
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div style={styles.page}>
        <div style={styles.successCard}>
          <div style={styles.successIcon}>✓</div>
          <h2 style={styles.successTitle}>Registration Successful!</h2>
          <p style={styles.successText}>Redirecting to login...</p>
        </div>
      </div>
    );
  }

  const departments = [
    'Computer Science', 'Electronics & Communication', 'Mechanical Engineering',
    'Civil Engineering', 'Electrical Engineering', 'Information Technology',
    'Chemical Engineering', 'Biotechnology', 'Mathematics', 'Physics',
  ];

  return (
    <div style={styles.page}>
      <div style={styles.bg} />
      <div style={styles.card}>
        <div style={styles.header}>
          <div style={styles.icon}>⬡</div>
          <h1 style={styles.title}>Create Account</h1>
          <p style={styles.subtitle}>Register as a verified voter</p>
        </div>

        {authError && (
          <div style={styles.errorBanner}>⚠ {authError}</div>
        )}

        {/* Wallet Connection Step */}
        <div style={styles.walletSection}>
          <div style={styles.walletLabel}>
            <span style={styles.stepBadge}>Step 1</span>
            Connect MetaMask Wallet
          </div>
          <WalletConnect />
          {isConnected && (
            <p style={styles.walletConnectedNote}>
              ✓ Wallet connected — address will be auto-linked to your account
            </p>
          )}
          {fieldErrors.walletAddress && (
            <span style={styles.fieldErr}>{fieldErrors.walletAddress}</span>
          )}
        </div>

        {/* Registration Form */}
        <div style={styles.formSection}>
          <div style={styles.walletLabel}>
            <span style={styles.stepBadge}>Step 2</span>
            Fill Your Details
          </div>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.row}>
            <Field label="Full Name" name="name" value={form.name}
              onChange={handleChange} placeholder="e.g., Arjun Sharma"
              error={fieldErrors.name} />
            <Field label="University ID" name="universityId" value={form.universityId}
              onChange={handleChange} placeholder="e.g., CS21B001"
              error={fieldErrors.universityId} />
          </div>

          <Field label="Email Address" name="email" type="email" value={form.email}
            onChange={handleChange} placeholder="yourname@university.edu"
            error={fieldErrors.email} />

          <div style={styles.field}>
            <label style={styles.label}>Department</label>
            <select name="department" value={form.department}
              onChange={handleChange}
              style={{ ...styles.input, ...(fieldErrors.department ? styles.inputError : {}) }}>
              <option value="">Select your department</option>
              {departments.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            {fieldErrors.department && <span style={styles.fieldErr}>{fieldErrors.department}</span>}
          </div>

          <div style={styles.row}>
            <Field label="Password" name="password" type="password"
              value={form.password} onChange={handleChange}
              placeholder="Min. 6 characters" error={fieldErrors.password} />
            <Field label="Confirm Password" name="confirmPassword" type="password"
              value={form.confirmPassword} onChange={handleChange}
              placeholder="Repeat password" error={fieldErrors.confirmPassword} />
          </div>

          {/* Wallet address display */}
          <div style={styles.field}>
            <label style={styles.label}>Wallet Address</label>
            <div style={styles.walletDisplay}>
              {effectiveWallet || 'Connect MetaMask first'}
            </div>
          </div>

          <button type="submit" disabled={isLoading} style={styles.submitBtn}>
            {isLoading ? '⟳ Registering...' : 'Create Voter Account →'}
          </button>
        </form>

        <p style={styles.footer}>
          Already registered?{' '}
          <Link to="/login" style={styles.link}>Sign in here</Link>
        </p>
      </div>
    </div>
  );
};

// Reusable field component
const Field = ({ label, name, type = 'text', value, onChange, placeholder, error }) => (
  <div style={styles.field}>
    <label style={styles.label}>{label}</label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      style={{ ...styles.input, ...(error ? styles.inputError : {}) }}
      autoComplete="off"
    />
    {error && <span style={styles.fieldErr}>{error}</span>}
  </div>
);

const styles = {
  page: {
    minHeight: '100vh',
    background: '#08081a',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '5rem 1.5rem 2rem',
    position: 'relative',
  },
  bg: {
    position: 'fixed',
    inset: 0,
    background: 'radial-gradient(ellipse 60% 40% at 50% 0%, rgba(0,200,255,0.07), transparent)',
    pointerEvents: 'none',
  },
  card: {
    position: 'relative',
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '20px',
    padding: '2.5rem',
    width: '100%',
    maxWidth: '640px',
    backdropFilter: 'blur(20px)',
  },
  header: { textAlign: 'center', marginBottom: '1.5rem' },
  icon: { fontSize: '2.5rem', color: '#00ff88', marginBottom: '0.75rem' },
  title: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 800,
    fontSize: '1.75rem',
    color: '#fff',
    margin: '0 0 0.5rem',
    letterSpacing: '-0.02em',
  },
  subtitle: {
    fontFamily: "'Syne', sans-serif",
    color: 'rgba(255,255,255,0.45)',
    fontSize: '0.9rem',
    margin: 0,
  },
  errorBanner: {
    background: 'rgba(255,80,80,0.1)',
    border: '1px solid rgba(255,80,80,0.3)',
    borderRadius: '8px',
    padding: '0.75rem 1rem',
    color: '#ff8080',
    fontFamily: "'Syne', sans-serif",
    fontSize: '0.875rem',
    marginBottom: '1.25rem',
  },
  walletSection: {
    background: 'rgba(0,255,136,0.04)',
    border: '1px solid rgba(0,255,136,0.15)',
    borderRadius: '12px',
    padding: '1.25rem',
    marginBottom: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  walletLabel: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    fontSize: '0.875rem',
    color: 'rgba(255,255,255,0.7)',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  stepBadge: {
    background: '#00ff88',
    color: '#000',
    padding: '0.1rem 0.4rem',
    borderRadius: '4px',
    fontSize: '0.7rem',
    fontWeight: 700,
  },
  walletConnectedNote: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.75rem',
    color: '#00ff88',
    margin: 0,
  },
  formSection: { marginBottom: '1rem' },
  form: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  row: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1rem',
  },
  field: { display: 'flex', flexDirection: 'column', gap: '0.4rem' },
  label: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '0.75rem',
    fontWeight: 600,
    color: 'rgba(255,255,255,0.55)',
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
  },
  input: {
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: '8px',
    padding: '0.7rem 0.9rem',
    color: '#fff',
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.85rem',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
    transition: 'border-color 0.2s',
  },
  inputError: { borderColor: 'rgba(255,80,80,0.5)' },
  walletDisplay: {
    background: 'rgba(0,255,136,0.06)',
    border: '1px solid rgba(0,255,136,0.2)',
    borderRadius: '8px',
    padding: '0.7rem 0.9rem',
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.8rem',
    color: '#00ff88',
    wordBreak: 'break-all',
  },
  fieldErr: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '0.72rem',
    color: '#ff8080',
  },
  submitBtn: {
    background: 'linear-gradient(135deg, #00ff88, #00c8ff)',
    color: '#000',
    border: 'none',
    borderRadius: '10px',
    padding: '0.9rem',
    fontFamily: "'Syne', sans-serif",
    fontWeight: 700,
    fontSize: '1rem',
    cursor: 'pointer',
    marginTop: '0.5rem',
    boxShadow: '0 0 24px rgba(0,255,136,0.2)',
    transition: 'all 0.2s',
  },
  footer: {
    textAlign: 'center',
    fontFamily: "'Syne', sans-serif",
    color: 'rgba(255,255,255,0.45)',
    fontSize: '0.875rem',
    marginTop: '1.5rem',
  },
  link: { color: '#00ff88', textDecoration: 'none', fontWeight: 600 },
  successCard: {
    background: 'rgba(0,255,136,0.08)',
    border: '1px solid rgba(0,255,136,0.3)',
    borderRadius: '20px',
    padding: '3rem',
    textAlign: 'center',
    maxWidth: '400px',
  },
  successIcon: {
    width: '72px',
    height: '72px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #00ff88, #00c8ff)',
    color: '#000',
    fontSize: '2rem',
    fontWeight: 700,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 1.5rem',
  },
  successTitle: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 800,
    fontSize: '1.5rem',
    color: '#fff',
    margin: '0 0 0.75rem',
  },
  successText: {
    fontFamily: "'JetBrains Mono', monospace",
    color: 'rgba(255,255,255,0.5)',
    fontSize: '0.85rem',
  },
};

export default Register;
