// ============================================================
// Login.jsx — Student login page with JWT authentication
// ============================================================
import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const { login, authError, setAuthError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/vote';

  const [form, setForm] = useState({ universityId: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setFieldErrors((prev) => ({ ...prev, [e.target.name]: '' }));
    setAuthError(null);
  };

  const validate = () => {
    const errs = {};
    if (!form.universityId.trim()) errs.universityId = 'University ID is required';
    if (!form.password) errs.password = 'Password is required';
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
      await login(form.universityId, form.password);
      navigate(redirectTo, { replace: true });
    } catch {
      // Error handled in AuthContext
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.bg} />
      <div style={styles.card}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.icon}>⬡</div>
          <h1 style={styles.title}>Welcome Back</h1>
          <p style={styles.subtitle}>Sign in to your VoteChain account</p>
        </div>

        {/* Error Banner */}
        {authError && (
          <div style={styles.errorBanner}>
            <span>⚠</span> {authError}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>University ID</label>
            <input
              type="text"
              name="universityId"
              value={form.universityId}
              onChange={handleChange}
              placeholder="e.g., CS21B001"
              style={{
                ...styles.input,
                ...(fieldErrors.universityId ? styles.inputError : {}),
              }}
              autoComplete="username"
            />
            {fieldErrors.universityId && (
              <span style={styles.fieldErr}>{fieldErrors.universityId}</span>
            )}
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Password</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter your password"
              style={{
                ...styles.input,
                ...(fieldErrors.password ? styles.inputError : {}),
              }}
              autoComplete="current-password"
            />
            {fieldErrors.password && (
              <span style={styles.fieldErr}>{fieldErrors.password}</span>
            )}
          </div>

          <button type="submit" disabled={isLoading} style={styles.submitBtn}>
            {isLoading ? (
              <span style={styles.loading}>
                <span style={styles.spinner}>◌</span> Verifying...
              </span>
            ) : (
              'Login to VoteChain →'
            )}
          </button>
        </form>

        {/* Footer */}
        <p style={styles.footer}>
          Don't have an account?{' '}
          <Link to="/register" style={styles.link}>
            Register here
          </Link>
        </p>

        {/* Demo credentials hint */}
        <div style={styles.demo}>
          <p style={styles.demoText}>
            Demo: ID: <code style={styles.code}>CS21B001</code> | Pass:{' '}
            <code style={styles.code}>demo123</code>
          </p>
          <p style={styles.demoText}>
            Admin: ID: <code style={styles.code}>ADMIN001</code> | Pass:{' '}
            <code style={styles.code}>admin123</code>
          </p>
        </div>
      </div>
    </div>
  );
};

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
    background: 'radial-gradient(ellipse 60% 50% at 50% 0%, rgba(0,255,136,0.08), transparent)',
    pointerEvents: 'none',
  },
  card: {
    position: 'relative',
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '20px',
    padding: '2.5rem',
    width: '100%',
    maxWidth: '440px',
    backdropFilter: 'blur(20px)',
  },
  header: {
    textAlign: 'center',
    marginBottom: '2rem',
  },
  icon: {
    fontSize: '2.5rem',
    color: '#00ff88',
    marginBottom: '0.75rem',
  },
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
    background: 'rgba(255, 80, 80, 0.1)',
    border: '1px solid rgba(255,80,80,0.3)',
    borderRadius: '8px',
    padding: '0.75rem 1rem',
    color: '#ff8080',
    fontFamily: "'Syne', sans-serif",
    fontSize: '0.875rem',
    marginBottom: '1.5rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem',
  },
  label: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '0.8rem',
    fontWeight: 600,
    color: 'rgba(255,255,255,0.6)',
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
  },
  input: {
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: '8px',
    padding: '0.75rem 1rem',
    color: '#fff',
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: '0.9rem',
    outline: 'none',
    transition: 'border-color 0.2s',
    width: '100%',
    boxSizing: 'border-box',
  },
  inputError: {
    borderColor: 'rgba(255,80,80,0.5)',
  },
  fieldErr: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '0.75rem',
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
    transition: 'all 0.2s',
    marginTop: '0.5rem',
    boxShadow: '0 0 24px rgba(0,255,136,0.2)',
  },
  loading: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
  },
  spinner: {
    animation: 'spin 1s linear infinite',
    display: 'inline-block',
  },
  footer: {
    textAlign: 'center',
    fontFamily: "'Syne', sans-serif",
    color: 'rgba(255,255,255,0.45)',
    fontSize: '0.875rem',
    marginTop: '1.5rem',
  },
  link: {
    color: '#00ff88',
    textDecoration: 'none',
    fontWeight: 600,
  },
  demo: {
    marginTop: '1.5rem',
    background: 'rgba(0,255,136,0.04)',
    border: '1px solid rgba(0,255,136,0.1)',
    borderRadius: '8px',
    padding: '0.75rem',
  },
  demoText: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '0.75rem',
    color: 'rgba(255,255,255,0.35)',
    margin: '0.2rem 0',
  },
  code: {
    fontFamily: "'JetBrains Mono', monospace",
    color: 'rgba(0,255,136,0.7)',
    background: 'rgba(0,255,136,0.08)',
    padding: '0.1rem 0.3rem',
    borderRadius: '3px',
  },
};

export default Login;
