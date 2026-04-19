// ============================================================
// ProtectedRoute.jsx — Restricts routes to authenticated users
// Redirects to /login if not authenticated
// Props: adminOnly — also restricts to admin role
// ============================================================
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { isAuthenticated, isAdmin, isLoading } = useAuth();
  const location = useLocation();

  // Show spinner while auth state is loading
  if (isLoading) {
    return (
      <div style={styles.loading}>
        <div style={styles.spinner}>◌</div>
        <p style={styles.loadingText}>Verifying credentials...</p>
      </div>
    );
  }

  // Not logged in → redirect to login, saving intended destination
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Admin-only route but user is not admin
  if (adminOnly && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children;
};

const styles = {
  loading: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#08081a',
    gap: '1rem',
  },
  spinner: {
    fontSize: '3rem',
    color: '#00ff88',
    animation: 'spin 1s linear infinite',
  },
  loadingText: {
    fontFamily: "'JetBrains Mono', monospace",
    color: 'rgba(255,255,255,0.4)',
    fontSize: '0.85rem',
    letterSpacing: '0.05em',
  },
};

export default ProtectedRoute;
