import React, { createContext, useContext, ReactNode, useState, useEffect, useCallback } from 'react';

interface AuthUser {
  shop: string;
  userId?: string;
  email?: string;
  scopes: string[];
}

interface AuthContextType {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: Error | null;
  setUser: (user: AuthUser | null) => void;
  setAccessToken: (token: string | null) => void;
  logout: () => void;
  refreshAuth: () => Promise<void>;
}

const AUTH_USER_KEY = 'shopify_auth_user';
const AUTH_TOKEN_KEY = 'shopify_auth_token';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUserState] = useState<AuthUser | null>(null);
  const [accessToken, setAccessTokenState] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem(AUTH_USER_KEY);
      const savedToken = localStorage.getItem(AUTH_TOKEN_KEY);

      if (savedUser && savedToken) {
        const parsedUser = JSON.parse(savedUser);
        setUserState(parsedUser);
        setAccessTokenState(savedToken);
      }
    } catch (err) {
      console.error('Failed to restore auth from localStorage:', err);
      setError(err instanceof Error ? err : new Error('Failed to restore auth'));
      localStorage.removeItem(AUTH_USER_KEY);
      localStorage.removeItem(AUTH_TOKEN_KEY);
    } finally {
      setLoading(false);
    }
  }, []);

  const setUser = useCallback((u: AuthUser | null) => {
    setUserState(u);
    if (u) {
      try {
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(u));
      } catch (err) {
        console.error('Failed to save user to localStorage:', err);
      }
    } else {
      localStorage.removeItem(AUTH_USER_KEY);
    }
  }, []);

  const setAccessToken = useCallback((t: string | null) => {
    setAccessTokenState(t);
    if (t) {
      try {
        localStorage.setItem(AUTH_TOKEN_KEY, t);
      } catch (err) {
        console.error('Failed to save token to localStorage:', err);
      }
    } else {
      localStorage.removeItem(AUTH_TOKEN_KEY);
    }
  }, []);

  const logout = useCallback(() => {
    setUserState(null);
    setAccessTokenState(null);
    setError(null);
    localStorage.removeItem(AUTH_USER_KEY);
    localStorage.removeItem(AUTH_TOKEN_KEY);
  }, []);

  const refreshAuth = useCallback(async () => {
    try {
      setLoading(true);
      const savedUser = localStorage.getItem(AUTH_USER_KEY);
      const savedToken = localStorage.getItem(AUTH_TOKEN_KEY);

      if (!savedUser || !savedToken) {
        throw new Error('No auth data found');
      }

      const parsedUser = JSON.parse(savedUser);
      setUserState(parsedUser);
      setAccessTokenState(savedToken);
      setError(null);
    } catch (err) {
      console.error('Failed to refresh auth:', err);
      setError(err instanceof Error ? err : new Error('Failed to refresh auth'));
      logout();
    } finally {
      setLoading(false);
    }
  }, [logout]);

  const value: AuthContextType = {
    user,
    accessToken,
    isAuthenticated: !!user && !!accessToken,
    loading,
    error,
    setUser,
    setAccessToken,
    logout,
    refreshAuth,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export type { AuthUser, AuthContextType };
