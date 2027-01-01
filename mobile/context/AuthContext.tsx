import * as SecureStore from 'expo-secure-store';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';
import { apiRequest, type ApiOptions } from '@/lib/api';

const SESSION_KEY = 'fieldwork.session.v1';

export type User = {
  id?: string;
  fullName: string;
  username?: string;
  email?: string;
  mobileNumber?: string;
  assignedRoute?: string | null;
  isActive?: boolean;
};

export type Session = {
  accessToken: string;
  refreshToken: string;
  user: User;
  role: string;
  permissions: string[];
  assignedDivisions: string[];
};

type AuthContextValue = {
  session: Session | null;
  loading: boolean;
  signIn: (login: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  request: <T>(path: string, options?: ApiOptions) => Promise<T>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function saveSession(session: Session | null) {
  if (Platform.OS === 'web') return;
  if (session) await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(session));
  else await SecureStore.deleteItemAsync(SESSION_KEY);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function restoreSession() {
      try {
        if (Platform.OS !== 'web') {
          const stored = await SecureStore.getItemAsync(SESSION_KEY);
          if (stored && active) setSession(JSON.parse(stored) as Session);
        }
      } catch {
        if (Platform.OS !== 'web') await SecureStore.deleteItemAsync(SESSION_KEY).catch(() => undefined);
      } finally {
        if (active) setLoading(false);
      }
    }
    void restoreSession();
    return () => { active = false; };
  }, []);

  async function signIn(login: string, password: string) {
    const nextSession = await apiRequest<Session>('/api/v1/auth/login', {
      method: 'POST',
      body: { login, password },
    });
    await saveSession(nextSession);
    setSession(nextSession);
  }

  async function signOut() {
    const current = session;
    setSession(null);
    await saveSession(null);
    if (current?.accessToken) {
      await apiRequest('/api/v1/auth/logout', { method: 'POST', token: current.accessToken }).catch(() => undefined);
    }
  }

  async function request<T>(path: string, options: ApiOptions = {}) {
    const current = session;
    if (!current?.accessToken) throw new Error('Your session has ended. Please sign in again.');
    try {
      return await apiRequest<T>(path, { ...options, token: current.accessToken });
    } catch (error) {
      if (!(error instanceof Error) || !('status' in error) || error.status !== 401) throw error;
      try {
        const refreshed = await apiRequest<Session>('/api/v1/auth/refresh', {
          method: 'POST',
          body: { refreshToken: current.refreshToken },
        });
        await saveSession(refreshed);
        setSession(refreshed);
        return await apiRequest<T>(path, { ...options, token: refreshed.accessToken });
      } catch (refreshError) {
        await signOut();
        throw refreshError;
      }
    }
  }

  return <AuthContext.Provider value={{ session, loading, signIn, signOut, request }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider.');
  return context;
}