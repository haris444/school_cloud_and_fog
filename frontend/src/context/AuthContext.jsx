import { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { login as apiLogin, getCurrentUser, getToken, setToken, clearToken } from '../services/api.js';

// Create the AuthContext
const AuthContext = createContext(null);

// AuthProvider component
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setTokenState] = useState(null);
  const [loading, setLoading] = useState(true);

  // On mount, check localStorage for existing token and fetch user
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = getToken();
      if (storedToken) {
        setTokenState(storedToken);
        try {
          const userData = await getCurrentUser();
          setUser(userData);
        } catch (error) {
          // Token invalid or expired, clear it
          clearToken();
          setTokenState(null);
          setUser(null);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  // Login function that stores token and user
  const login = useCallback(async (username, password) => {
    const data = await apiLogin(username, password);
    if (data.access_token) {
      setTokenState(data.access_token);
      // Fetch user data after successful login
      const userData = await getCurrentUser();
      setUser(userData);
    }
    return data;
  }, []);

  // Logout function that clears token and user
  const logout = useCallback(() => {
    clearToken();
    setTokenState(null);
    setUser(null);
  }, []);

  // Refresh user data from API (to get updated team_roles, etc.)
  const refreshUser = useCallback(async () => {
    if (token) {
      try {
        const userData = await getCurrentUser();
        setUser(userData);
        return userData;
      } catch (error) {
        // Token invalid or expired
        clearToken();
        setTokenState(null);
        setUser(null);
        return null;
      }
    }
    return null;
  }, [token]);

  // Computed isAuthenticated value
  const isAuthenticated = useMemo(() => {
    return !!token && !!user;
  }, [token, user]);

  // Memoize context value to prevent unnecessary re-renders
  const value = useMemo(() => ({
    user,
    token,
    loading,
    isAuthenticated,
    login,
    logout,
    refreshUser,
  }), [user, token, loading, isAuthenticated, login, logout, refreshUser]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// useAuth hook for consuming context
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
