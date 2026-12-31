import { createContext, useContext, useMemo, useState } from 'react';
import { apiRequest } from '../lib/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);

  async function signIn(login, password) {
    const data = await apiRequest('/api/v1/auth/login', { method: 'POST', body: { login, password } });
    setSession(data);
    return data;
  }

  async function signOut() {
    const accessToken = session?.accessToken;
    setSession(null);
    if (accessToken) {
      try {
        await apiRequest('/api/v1/auth/logout', { method: 'POST', token: accessToken });
      } catch {
        // Local sign-out still completes if the service is unreachable.
      }
    }
  }

  async function request(path, options = {}) {
    if (!session?.accessToken) throw new Error('Your session has ended. Please sign in again.');
    try {
      return await apiRequest(path, { ...options, token: session.accessToken });
    } catch (error) {
      if (error.status !== 401 || !session.refreshToken) throw error;
      try {
        const refreshed = await apiRequest('/api/v1/auth/refresh', {
          method: 'POST',
          body: { refreshToken: session.refreshToken },
        });
        setSession(refreshed);
        return await apiRequest(path, { ...options, token: refreshed.accessToken });
      } catch (refreshError) {
        setSession(null);
        throw refreshError;
      }
    }
  }

  const value = useMemo(() => ({
    session,
    user: session?.user ?? null,
    role: session?.role ?? null,
    permissions: session?.permissions ?? [],
    signIn,
    signOut,
    request,
  }), [session]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider.');
  return context;
}