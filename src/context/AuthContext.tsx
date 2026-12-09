import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/auth';
import { usersApi } from '../api/users';
import {
  decodeJwt,
  getStoredToken,
  setStoredToken,
} from '../api/client';
import type { LoginRequestDto, Role, SignUpRequestDto, UserDto } from '../types/api';

interface AuthContextValue {
  user: UserDto | null;
  roles: Role[];
  isAuthenticated: boolean;
  isManager: boolean;
  loading: boolean;
  login: (payload: LoginRequestDto) => Promise<Role[]>;
  signup: (payload: SignUpRequestDto) => Promise<void>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserDto | null>(null);
  const [roles, setRoles] = useState<Role[]>(() => {
    const decoded = decodeJwt(getStoredToken());
    return decoded?.roles ?? [];
  });
  const [loading, setLoading] = useState<boolean>(Boolean(getStoredToken()));

  const clearSession = useCallback(() => {
    setStoredToken(null);
    setUser(null);
    setRoles([]);
  }, []);

  const refreshProfile = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      clearSession();
      setLoading(false);
      return;
    }
    const decoded = decodeJwt(token);
    if (decoded) {
      setRoles(decoded.roles);
    }
    try {
      const profile = await usersApi.getProfile();
      setUser(profile);
    } catch {
      clearSession();
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    refreshProfile();
    const handleUnauthorized = () => clearSession();
    window.addEventListener('stayfinder:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('stayfinder:unauthorized', handleUnauthorized);
  }, [refreshProfile, clearSession]);

  const login = async (payload: LoginRequestDto): Promise<Role[]> => {
    const res = await authApi.login(payload);
    setStoredToken(res.accessToken);
    const decoded = decodeJwt(res.accessToken);
    const nextRoles = decoded?.roles ?? [];
    setRoles(nextRoles);
    const profile = await usersApi.getProfile();
    setUser(profile);
    return nextRoles;
  };

  const signup = async (payload: SignUpRequestDto): Promise<void> => {
    await authApi.signup(payload);
  };

  const logout = () => {
    clearSession();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        roles,
        isAuthenticated: Boolean(user && getStoredToken()),
        isManager: roles.includes('HOTEL_MANAGER'),
        loading,
        login,
        signup,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
