'use client';

import { useState, useEffect, useCallback } from 'react';
import { AuthUser, getUser, setUser, setTokens, removeTokens, isAuthenticated } from '../lib/auth';
import api from '../lib/api';
import type { AuthResponse, LoginPayload, RegisterPayload } from '../types';

export function useAuth() {
  const [user, setCurrentUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = getUser();
    setCurrentUser(storedUser);
    setLoading(false);
  }, []);

  const login = useCallback(async (payload: LoginPayload) => {
    const data = await api.post<AuthResponse>('/auth/login', payload, { noAuth: true });
    setTokens(data.accessToken, data.refreshToken);
    const authUser: AuthUser = {
      id: data.user.id,
      email: data.user.email,
      role: data.user.role as AuthUser['role'],
      firstName: data.user.firstName,
      lastName: data.user.lastName,
    };
    setUser(authUser);
    setCurrentUser(authUser);
    return authUser;
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    const data = await api.post<AuthResponse>('/auth/register', payload, { noAuth: true });
    setTokens(data.accessToken, data.refreshToken);
    const authUser: AuthUser = {
      id: data.user.id,
      email: data.user.email,
      role: data.user.role as AuthUser['role'],
      firstName: data.user.firstName,
      lastName: data.user.lastName,
    };
    setUser(authUser);
    setCurrentUser(authUser);
    return authUser;
  }, []);

  const signOut = useCallback(() => {
    removeTokens();
    setCurrentUser(null);
    window.location.href = '/login';
  }, []);

  return {
    user,
    loading,
    isLoggedIn: isAuthenticated() && !!user,
    login,
    register,
    logout: signOut,
  };
}

export default useAuth;
