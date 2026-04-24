import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface AuthUser {
  token: string;
  loginId: string;
  hasVoted: boolean;
  userId: number;
}

interface AuthContextType {
  user: AuthUser | null;
  login: (data: AuthUser) => void;
  logout: () => void;
  setHasVoted: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const stored = localStorage.getItem('auth');
    return stored ? JSON.parse(stored) : null;
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem('auth', JSON.stringify(user));
      localStorage.setItem('token', user.token);
    } else {
      localStorage.removeItem('auth');
      localStorage.removeItem('token');
    }
  }, [user]);

  const login = (data: AuthUser) => setUser(data);
  const logout = () => setUser(null);
  const setHasVoted = () => setUser(u => u ? { ...u, hasVoted: true } : null);

  return (
    <AuthContext.Provider value={{ user, login, logout, setHasVoted }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
}
