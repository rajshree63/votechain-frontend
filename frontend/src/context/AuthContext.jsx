// ============================================================
// AuthContext.jsx — Authentication state management
// Handles JWT token, user data, login/logout flow
// ============================================================
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { loginStudent, registerStudent, getProfile } from '../services/api';

const AuthContext = createContext(null);

const TOKEN_KEY = 'votechain_token';
const USER_KEY = 'votechain_user';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  // Load user profile if token exists on mount
  useEffect(() => {
    const loadUser = async () => {
      if (token) {
        try {
          const savedUser = localStorage.getItem(USER_KEY);
          if (savedUser) {
            setUser(JSON.parse(savedUser));
          }
          // Optionally re-validate token with backend
          // const profile = await getProfile();
          // setUser(profile);
        } catch {
          logout();
        }
      }
      setIsLoading(false);
    };
    loadUser();
  }, []);

  /**
   * Login: POST credentials, store token + user
   */
  const login = useCallback(async (universityId, password) => {
    setAuthError(null);
    try {
      const data = await loginStudent({ universityId, password });
      const { token: newToken, user: userData } = data;
      localStorage.setItem(TOKEN_KEY, newToken);
      localStorage.setItem(USER_KEY, JSON.stringify(userData));
      setToken(newToken);
      setUser(userData);
      return userData;
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please try again.';
      setAuthError(msg);
      throw new Error(msg);
    }
  }, []);

  /**
   * Register: POST student data
   */
  const register = useCallback(async (formData) => {
    setAuthError(null);
    try {
      const data = await registerStudent(formData);
      return data;
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed.';
      setAuthError(msg);
      throw new Error(msg);
    }
  }, []);

  /**
   * Logout: clear all stored auth data
   */
  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const value = {
    user,
    token,
    isLoading,
    authError,
    isAuthenticated: Boolean(token && user),
    isAdmin: user?.role === 'admin',
    login,
    register,
    logout,
    setAuthError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
