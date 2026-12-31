import React, { createContext, useContext, useState, useEffect } from 'react';
import superAdminApi from '../services/superAdminApi';
import { markSuperAdminHasAccount, shouldRefreshToken } from '../utils/authNavigation';

const SuperAdminAuthContext = createContext(null);

export const SuperAdminAuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(() => {
    try {
      const saved = localStorage.getItem('levoralead_superadmin_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('levoralead_superadmin_token'));
  const [loading, setLoading] = useState(true);
  const [bootstrapRequired, setBootstrapRequired] = useState(false);

  // Check bootstrap status & verify session on mount
  useEffect(() => {
    const initAuth = async () => {
      try {
        const bootstrapRes = await superAdminApi.get('/auth/bootstrap-status');
        setBootstrapRequired(bootstrapRes.data.bootstrapRequired);

        const storedToken = localStorage.getItem('levoralead_superadmin_token');
        if (storedToken) {
          const res = await superAdminApi.get('/auth/me');
          if (res.data.success) {
            setAdmin(res.data.admin);
            localStorage.setItem('levoralead_superadmin_user', JSON.stringify(res.data.admin));
            markSuperAdminHasAccount();

            // Silently extend the 30-day rolling session when valid and nearing refresh window
            if (shouldRefreshToken(storedToken, 20)) {
              try {
                const refreshRes = await superAdminApi.post('/auth/refresh');
                if (refreshRes.data?.success && refreshRes.data.token) {
                  setToken(refreshRes.data.token);
                  localStorage.setItem('levoralead_superadmin_token', refreshRes.data.token);
                }
              } catch {
                // Non-fatal: keep existing valid token
              }
            }
          }
        }
      } catch (err) {
        if (err?.response?.status === 401) {
          setAdmin(null);
          setToken(null);
          localStorage.removeItem('levoralead_superadmin_token');
          localStorage.removeItem('levoralead_superadmin_user');
        }
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    const res = await superAdminApi.post('/auth/login', { email, password });
    if (res.data.success) {
      const { token: newToken, admin: adminData } = res.data;
      setToken(newToken);
      setAdmin(adminData);
      localStorage.setItem('levoralead_superadmin_token', newToken);
      localStorage.setItem('levoralead_superadmin_user', JSON.stringify(adminData));
      markSuperAdminHasAccount();
      return adminData;
    }
    throw new Error(res.data.message || 'Login failed');
  };

  const logout = async () => {
    try {
      await superAdminApi.post('/auth/logout');
    } catch {
      // Ignore network errors on logout
    }
    setAdmin(null);
    setToken(null);
    localStorage.removeItem('levoralead_superadmin_token');
    localStorage.removeItem('levoralead_superadmin_user');
  };

  const isSuperAdmin = admin?.role === 'super_admin';

  return (
    <SuperAdminAuthContext.Provider
      value={{
        admin,
        token,
        loading,
        isAuthenticated: !!token && !!admin,
        isSuperAdmin,
        bootstrapRequired,
        setBootstrapRequired,
        login,
        logout,
        setAdmin,
        setToken,
      }}
    >
      {children}
    </SuperAdminAuthContext.Provider>
  );
};

export const useSuperAdminAuth = () => {
  const context = useContext(SuperAdminAuthContext);
  if (!context) {
    throw new Error('useSuperAdminAuth must be used within a SuperAdminAuthProvider');
  }
  return context;
};
