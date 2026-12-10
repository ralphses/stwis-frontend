'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '@/types';
import { api } from '@/lib/api';
import { clearClientCaches, clearClientCacheDatabase, getConfiguredBackendUrl } from '@/lib/security';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isAuthModalOpen: boolean;
  authModalMode: 'signin' | 'signup';
  socialProviders: { google: boolean; facebook: boolean };
  openAuthModal: (mode?: 'signin' | 'signup') => void;
  closeAuthModal: () => void;
  setAuthModalMode: (mode: 'signin' | 'signup') => void;
  login: (credentials: { email: string; password: string }) => Promise<{ success: boolean; user?: User; message?: string; code?: string }>;
  register: (data: { name: string; email: string; phone?: string; password: string; password_confirmation: string }) => Promise<{ success: boolean; user?: User; message?: string }>;
  updateUser: (user: User) => void;
  loginWithGoogle: () => void;
  loginWithFacebook: () => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'signup'>('signin');
  const [socialProviders, setSocialProviders] = useState({ google: false, facebook: false });

  useEffect(() => {
    const verifyUser = async () => {
      try {
        const res = await api.getUser();
        setUser(res.success && res.data?.user ? res.data.user : null);
      } catch {
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    verifyUser();
  }, []);

  useEffect(() => {
    api.getSocialProviders().then((res) => {
      if (res.success && res.data?.providers) setSocialProviders(res.data.providers);
    }).catch(() => undefined);
  }, []);

  const openAuthModal = (mode: 'signin' | 'signup' = 'signin') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  const login = async (credentials: { email: string; password: string }) => {
    try {
      const res = await api.login(credentials);
      if (res.success && res.data && res.data.user) {
        setUser(res.data.user);
        closeAuthModal();
        return { success: true, user: res.data.user, message: res.message || 'Logged in successfully' };
      }
      return { success: false, code: res.code, message: res.message || 'Invalid email or password' };
    } catch (err) {
      return { success: false, message: err instanceof Error ? err.message : 'Network error occurred' };
    }
  };

  const register = async (data: { name: string; email: string; phone?: string; password: string; password_confirmation: string }) => {
    try {
      const res = await api.register(data);
      if (res.success && res.data && res.data.user) {
        setUser(res.data.user);
        closeAuthModal();
        return { success: true, user: res.data.user, message: res.message || 'Registered successfully' };
      }
      return { success: false, message: res.message || 'Registration failed' };
    } catch (err) {
      return { success: false, message: err instanceof Error ? err.message : 'Network error occurred' };
    }
  };

  const loginWithGoogle = () => {
    const backendUrl = getConfiguredBackendUrl();
    // Redirect to Laravel Socialite Google OAuth endpoint configured in backend
    window.location.assign(`${backendUrl}/auth/redirect`);
  };

  const loginWithFacebook = () => {
    const backendUrl = getConfiguredBackendUrl();
    window.location.assign(`${backendUrl}/auth/facebook/redirect`);
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch (e) {
      console.error('Logout error:', e);
    } finally {
      setUser(null);
      clearClientCaches();
      clearClientCacheDatabase();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        isAuthModalOpen,
        authModalMode,
        socialProviders,
        openAuthModal,
        closeAuthModal,
        setAuthModalMode,
        login,
        register,
        updateUser: setUser,
        loginWithGoogle,
        loginWithFacebook,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
