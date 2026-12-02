import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { ApiError } from '../services/api';
import { authService, type AuthResponse } from '../services/authService';
import { storage } from '../services/storage';
import type { User } from '../types';

export type AuthStatus = 'loading' | 'authenticated' | 'guest';

interface AuthState {
  user: User | null;
  token: string | null;
  status: AuthStatus;
}

export interface AuthContextValue extends AuthState {
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  clearError: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

const GUEST: AuthState = { user: null, token: null, status: 'guest' };

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(() => {
    const token = storage.getToken();
    return token ? { user: null, token, status: 'loading' } : GUEST;
  });
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const token = storage.getToken();
    if (!token) return;
    let active = true;
    const retry = () => setAttempt((n) => n + 1);
    authService
      .me()
      .then(({ user }) => {
        if (active) setState({ user, token, status: 'authenticated' });
      })
      .catch((err: unknown) => {
        if (!active) return;
        if (err instanceof ApiError && err.status === 401) storage.clearToken();
        else {
          setError(err instanceof Error ? err.message : 'Could not restore your session');
          window.addEventListener('online', retry, { once: true });
        }
        setState(GUEST);
      });
    return () => {
      active = false;
      window.removeEventListener('online', retry);
    };
  }, [attempt]);

  const authenticate = useCallback(async (action: () => Promise<AuthResponse>) => {
    setError(null);
    try {
      const { token, user } = await action();
      storage.setToken(token);
      setState({ user, token, status: 'authenticated' });
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      return false;
    }
  }, []);

  const login = useCallback(
    (email: string, password: string) => authenticate(() => authService.login(email, password)),
    [authenticate],
  );

  const signup = useCallback(
    (name: string, email: string, password: string) => authenticate(() => authService.signup(name, email, password)),
    [authenticate],
  );

  const logout = useCallback(() => {
    storage.clearToken();
    setError(null);
    setState(GUEST);
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const value = useMemo(
    () => ({ ...state, error, login, signup, logout, clearError }),
    [state, error, login, signup, logout, clearError],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
