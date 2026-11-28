'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '@/types';
import { api } from '@/lib/api';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isAuthModalOpen: boolean;
  authModalMode: 'signin' | 'signup';
  openAuthModal: (mode?: 'signin' | 'signup') => void;
  closeAuthModal: () => void;
  setAuthModalMode: (mode: 'signin' | 'signup') => void;
  login: (credentials: { email: string; password: string }) => Promise<{ success: boolean; user?: User; message?: string }>;
  register: (data: { name: string; email: string; phone?: string; password: string; password_confirmation: string }) => Promise<{ success: boolean; user?: User; message?: string }>;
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

  useEffect(() => {
    // Check local storage and session on initial load
    const storedUser = localStorage.getItem('stwis_user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error('Failed to parse cached user:', e);
      }
    }

    // Verify session with backend API only if user was previously logged in
    if (storedUser) {
      const verifyUser = async () => {
        try {
          const res = await api.getUser();
          if (res.success && res.data && res.data.user) {
            setUser(res.data.user);
            localStorage.setItem('stwis_user', JSON.stringify(res.data.user));
          } else {
            setUser(null);
            localStorage.removeItem('stwis_user');
          }
        } catch {
          // Session expired or invalid token
          setUser(null);
          localStorage.removeItem('stwis_user');
        } finally {
          setIsLoading(false);
        }
      };

      verifyUser();
    } else {
      setIsLoading(false);
    }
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
        localStorage.setItem('stwis_user', JSON.stringify(res.data.user));
        closeAuthModal();
        return { success: true, user: res.data.user, message: res.message || 'Logged in successfully' };
      }
      return { success: false, message: res.message || 'Invalid email or password' };
    } catch (err) {
      return { success: false, message: err instanceof Error ? err.message : 'Network error occurred' };
    }
  };

  const register = async (data: { name: string; email: string; phone?: string; password: string; password_confirmation: string }) => {
    try {
      const res = await api.register(data);
      if (res.success && res.data && res.data.user) {
        setUser(res.data.user);
        localStorage.setItem('stwis_user', JSON.stringify(res.data.user));
        closeAuthModal();
        return { success: true, user: res.data.user, message: res.message || 'Registered successfully' };
      }
      return { success: false, message: res.message || 'Registration failed' };
    } catch (err) {
      return { success: false, message: err instanceof Error ? err.message : 'Network error occurred' };
    }
  };

  const loginWithGoogle = () => {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';
    // Redirect to Laravel Socialite Google OAuth endpoint configured in backend
    window.location.href = `${backendUrl}/auth/redirect`;
  };

  const loginWithFacebook = () => {
    const appId = process.env.NEXT_PUBLIC_FACEBOOK_APP_ID || '110931412001739';
    const redirectUri = encodeURIComponent(typeof window !== 'undefined' ? `${window.location.origin}/login/facebook/callback` : '');
    // Redirect to standard Facebook OAuth dialog
    window.location.href = `https://www.facebook.com/v20.0/dialog/oauth?client_id=${appId}&redirect_uri=${redirectUri}&scope=email,public_profile&response_type=token`;
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch (e) {
      console.error('Logout error:', e);
    } finally {
      setUser(null);
      localStorage.removeItem('stwis_user');
      localStorage.removeItem('stwis_auth_token');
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
        openAuthModal,
        closeAuthModal,
        setAuthModalMode,
        login,
        register,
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
