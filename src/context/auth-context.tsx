import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { apiFetch, setTokens, clearTokens } from '../lib/api';
import type { User, AuthResponse } from '../types';

/**
 * Registration request body. `email` + `password` are always required; any
 * extra fields the backend register schema needs (name, username, …) are
 * forwarded verbatim, so widening that schema never silently drops a field.
 */
interface RegisterPayload {
  email: string;
  password: string;
  [key: string]: unknown;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  googleLogin: (token: string) => Promise<void>;
  // @octiq-auth-context-type
  changePassword: (email: string, currentPassword: string, newPassword: string) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      setLoading(false);
      return;
    }
    apiFetch('/api/auth/me')
      .then(res => res.ok ? res.json() : Promise.reject())
      .catch(() => clearTokens())
      .then(data => { if (data) setUser(data.user); })
      .finally(() => setLoading(false));
  }, []);

  async function login(email: string, password: string) {
    const res = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      const err = await res.json();
      const e = new Error(err.error ?? 'Login failed') as Error & { code?: string; status?: number };
      e.code = err.code;
      e.status = res.status;
      throw e;
    }
    const data: AuthResponse = await res.json();
    setTokens(data.accessToken, data.refreshToken);
    setUser(data.user);
  }

  async function changePassword(email: string, currentPassword: string, newPassword: string) {
    const res = await apiFetch('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ email, currentPassword, newPassword }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error ?? 'Password change failed');
    }
  }

  async function register(payload: RegisterPayload) {
    const res = await apiFetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error);
    }
    const data: AuthResponse = await res.json();
    setTokens(data.accessToken, data.refreshToken);
    setUser(data.user);
  }

  async function googleLogin(token: string) {
    const res = await apiFetch('/api/auth/google', {
      method: 'POST',
      body: JSON.stringify({ token }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error ?? 'Google login failed');
    }
    const data: AuthResponse = await res.json();
    setTokens(data.accessToken, data.refreshToken);
    setUser(data.user);
  }

  // @octiq-auth-context-methods

  function logout() {
    clearTokens();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, changePassword, register, logout, googleLogin /* @octiq-auth-context-value */ }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
