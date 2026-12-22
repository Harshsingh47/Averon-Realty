'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { fetchCurrentUser, logoutUser } from '@/lib/api';

const AuthContext = createContext({
  user: null,
  loading: true,
  setUser: () => {},
  refreshUser: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const current = await fetchCurrentUser();
      setUser(current);
      return current;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchCurrentUser()
      .then((current) => {
        if (active) setUser(current);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } finally {
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, setUser, refreshUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

export function getDashboardPathForRole(role) {
  switch (role) {
    case 'AGENT_BROKER':
      return '/dashboard/agent';
    case 'ADMIN':
      return '/dashboard/admin';
    case 'SALES_EXECUTIVE':
      return '/dashboard/sales';
    case 'PROPERTY_OWNER':
    default:
      return '/dashboard/owner';
  }
}
