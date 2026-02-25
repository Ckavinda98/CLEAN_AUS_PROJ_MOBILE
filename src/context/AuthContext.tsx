import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import * as authApi from '../api/auth';
import type { UserMe } from '../api/types';

const TOKEN_KEY = 'cleanaus_token';

async function getStoredToken(): Promise<string | null> {
  if (Platform.OS === 'web') {
    if (typeof localStorage !== 'undefined') return localStorage.getItem(TOKEN_KEY);
    return null;
  }
  return SecureStore.getItemAsync(TOKEN_KEY);
}

async function setStoredToken(token: string | null): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof localStorage !== 'undefined') {
      if (token) localStorage.setItem(TOKEN_KEY, token);
      else localStorage.removeItem(TOKEN_KEY);
    }
    return;
  }
  if (token) await SecureStore.setItemAsync(TOKEN_KEY, token);
  else await SecureStore.deleteItemAsync(TOKEN_KEY);
}

interface AuthContextType {
  token: string | null;
  user: UserMe | null;
  loading: boolean;
  /** True after registration until user completes package selection. */
  pendingPackageSelection: boolean;
  clearPendingPackageSelection: () => void;
  /** Skip backend and continue to Package Selection (demo mode; token not persisted). */
  setDemoAuthForPackageSelection: () => void;
  login: (email: string, password: string) => Promise<void>;
  register: (data: Parameters<typeof authApi.register>[0]) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserMe | null>(null);
  const [loading, setLoading] = useState(true);
  const [pendingPackageSelection, setPendingPackageSelection] = useState(false);

  const clearPendingPackageSelection = useCallback(() => setPendingPackageSelection(false), []);

  const setDemoAuthForPackageSelection = useCallback(() => {
    setToken('demo');
    setUser({ id: 'demo', email: '', role: 'Client' });
    setPendingPackageSelection(true);
    // Intentionally do not persist token so reload returns to login
  }, []);

  const refreshUser = useCallback(async () => {
    const t = await getStoredToken();
    if (!t) {
      setToken(null);
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const u = await authApi.me(t);
      setToken(t);
      setUser(u);
    } catch {
      await setStoredToken(null);
      setToken(null);
      setUser(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    getStoredToken().then((t) => {
      if (cancelled) return;
      if (!t) {
        setLoading(false);
        return;
      }
      authApi.me(t)
        .then((u) => {
          if (!cancelled) {
            setToken(t);
            setUser(u);
          }
        })
        .catch(() => {
          if (!cancelled) setStoredToken(null).then(() => setToken(null));
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    });
    return () => { cancelled = true; };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await authApi.login(email, password);
    await setStoredToken(res.token);
    const u = await authApi.me(res.token);
    setToken(res.token);
    setUser(u);
  }, []);

  const register = useCallback(async (data: Parameters<typeof authApi.register>[0]) => {
    const res = await authApi.register(data);
    await setStoredToken(res.token);
    const u = await authApi.me(res.token);
    setToken(res.token);
    setUser(u);
    setPendingPackageSelection(true);
  }, []);

  const logout = useCallback(() => {
    setStoredToken(null);
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{ token, user, loading, pendingPackageSelection, clearPendingPackageSelection, setDemoAuthForPackageSelection, login, register, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
