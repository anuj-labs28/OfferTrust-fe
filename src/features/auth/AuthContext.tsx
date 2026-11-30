import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '@/shared/api/endpoints';
import { getStoredAuth, setStoredAuth, onAuthExpired } from '@/shared/api/client';
import type { AuthResponse, RegisterRequest, Role } from '@/shared/types/api';

interface AuthContextValue {
  user: AuthResponse | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<AuthResponse>;
  register: (payload: RegisterRequest) => Promise<AuthResponse>;
  logout: () => void;
  updateUserFullName: (fullName: string) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function getRoleHomePath(role: Role): string {
  switch (role) {
    case 'CANDIDATE':
      return '/candidate';
    case 'HR':
      return '/hr';
    case 'COMPANY_ADMIN':
      return '/company-admin';
    case 'PLACEMENT_COORDINATOR':
      return '/coordinator';
    case 'PLATFORM_ADMIN':
      return '/admin';
    default:
      return '/';
  }
}

export function getRoleLabel(role: Role): string {
  switch (role) {
    case 'CANDIDATE':
      return 'Candidate';
    case 'HR':
      return 'HR Recruiter';
    case 'COMPANY_ADMIN':
      return 'Company Admin';
    case 'PLACEMENT_COORDINATOR':
      return 'Placement Coordinator';
    case 'PLATFORM_ADMIN':
      return 'Platform Super Admin';
    default:
      return role;
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthResponse | null>(() => getStoredAuth());

  const logout = useCallback(() => {
    setStoredAuth(null);
    setUser(null);
  }, []);

  useEffect(() => {
    onAuthExpired(() => {
      setUser(null);
    });
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const data = await authApi.login({ email, password });
    setStoredAuth(data);
    setUser(data);
    return data;
  }, []);

  const register = useCallback(async (payload: RegisterRequest) => {
    const data = await authApi.register(payload);
    setStoredAuth(data);
    setUser(data);
    return data;
  }, []);

  const updateUserFullName = useCallback((fullName: string) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, fullName };
      setStoredAuth(updated);
      return updated;
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user?.accessToken),
        login,
        register,
        logout,
        updateUserFullName,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
