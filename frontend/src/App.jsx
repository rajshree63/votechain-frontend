// ============================================================
// App.jsx — Root component: routing, providers, global styles
// ============================================================
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { WalletProvider } from './context/WalletContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Vote from './pages/Vote';
import Results from './pages/Results';
import AdminDashboard from './pages/AdminDashboard';

// ── Global CSS injected via style tag ───────────────────────
const globalStyles = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  html { scroll-behavior: smooth; }

  body {
    background: #08081a;
    color: #ffffff;
    font-family: 'Syne', sans-serif;
    -webkit-font-smoothing: antialiased;
    overflow-x: hidden;
  }

  /* Remove default select styling */
  select {
    appearance: none;
    -webkit-appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='rgba(255,255,255,0.3)' stroke-width='1.5' fill='none'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 0.9rem center;
    padding-right: 2.5rem !important;
    cursor: pointer;
  }

  select option {
    background: #0f1024;
    color: #fff;
  }

  /* Input focus glow */
  input:focus, select:focus {
    border-color: rgba(0, 255, 136, 0.4) !important;
    box-shadow: 0 0 0 3px rgba(0, 255, 136, 0.08);
    outline: none;
  }

  /* Scrollbar */
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: rgba(255,255,255,0.02); }
  ::-webkit-scrollbar-thumb { background: rgba(0,255,136,0.2); border-radius: 3px; }
  ::-webkit-scrollbar-thumb:hover { background: rgba(0,255,136,0.4); }

  /* Keyframe animations */
  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }

  @keyframes float {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-8px); }
  }

  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.4; }
  }

  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(12px); }
    to { opacity: 1; transform: translateY(0); }
  }

  /* Button hover effects */
  button:not(:disabled):hover {
    filter: brightness(1.1);
  }

  a:hover {
    filter: brightness(1.1);
  }

  /* Mobile responsive fixes */
  @media (max-width: 768px) {
    .desktop-only { display: none !important; }
  }
`;

const StyleInjector = () => (
  <style dangerouslySetInnerHTML={{ __html: globalStyles }} />
);

function App() {
  return (
    <BrowserRouter>
      <StyleInjector />
      <AuthProvider>
        <WalletProvider>
          <Navbar />
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/results" element={<Results />} />

            {/* Protected: must be authenticated */}
            <Route
              path="/vote"
              element={
                <ProtectedRoute>
                  <Vote />
                </ProtectedRoute>
              }
            />

            {/* Protected: admin only */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute adminOnly>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />

            {/* 404 fallback */}
            <Route
              path="*"
              element={
                <div style={{
                  minHeight: '100vh',
                  background: '#08081a',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '1rem',
                  fontFamily: "'Syne', sans-serif",
                }}>
                  <div style={{ fontSize: '4rem', color: 'rgba(0,255,136,0.2)' }}>404</div>
                  <h2 style={{ color: '#fff', fontSize: '1.5rem', fontWeight: 700 }}>Page Not Found</h2>
                  <a href="/" style={{
                    color: '#00ff88',
                    textDecoration: 'none',
                    border: '1px solid rgba(0,255,136,0.3)',
                    padding: '0.5rem 1.25rem',
                    borderRadius: '8px',
                    fontFamily: "'Syne', sans-serif",
                    fontSize: '0.9rem',
                  }}>
                    ← Back Home
                  </a>
                </div>
              }
            />
          </Routes>
        </WalletProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
