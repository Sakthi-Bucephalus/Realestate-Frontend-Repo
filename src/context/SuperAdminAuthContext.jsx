import React, { createContext, useContext, useState, useEffect } from 'react';
import superAdminApi from '../services/superAdminApi';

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
          }
        }
      } catch (err) {
        // Token invalid or unauthenticated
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
