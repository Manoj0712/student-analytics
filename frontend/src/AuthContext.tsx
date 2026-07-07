import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import api from './api';
import type { Role, User } from './types';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (payload: { email: string; password: string }) => Promise<void>;
  register: (payload: { name: string; email: string; password: string; role: Role }) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const TOKEN_KEY = 'student-analytics-token';

const normalizeUser = (user: any): User => ({
  id: user.id || user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatarUrl: user.avatarUrl,
  notes: user.notes || [],
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const syncAuth = useCallback((token: string, nextUser: any) => {
    localStorage.setItem(TOKEN_KEY, token);
    setUser(normalizeUser(nextUser));
  }, []);

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    const { data } = await api.get('/auth/me');
    setUser(normalizeUser(data.user));
    setLoading(false);
  }, []);

  useEffect(() => {
    refreshUser().catch(() => {
      localStorage.removeItem(TOKEN_KEY);
      setUser(null);
      setLoading(false);
    });
  }, []);

  const login = useCallback(async (payload: { email: string; password: string }) => {
    const { data } = await api.post('/auth/login', payload);
    syncAuth(data.token, data.user);
  }, [syncAuth]);

  const register = useCallback(async (payload: { name: string; email: string; password: string; role: Role }) => {
    const { data } = await api.post('/auth/register', payload);
    syncAuth(data.token, data.user);
  }, [syncAuth]);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, register, logout, refreshUser }),
    [user, loading, login, register, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return value;
};
