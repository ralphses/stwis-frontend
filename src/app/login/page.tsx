'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { getDashboardPath, normalizeRole, isAdminRole } from '@/lib/auth';
import {
  Mail,
  Lock,
  ArrowRight,
  AlertCircle,
  Eye,
  EyeOff,
  ShieldCheck,
  CheckCircle2,
  Loader2,
  Users,
  Handshake,
  Store,
} from 'lucide-react';

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, loginWithGoogle, loginWithFacebook, socialProviders, user, isAuthenticated } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [passwordResetRequired, setPasswordResetRequired] = useState(false);
  const [successInfo, setSuccessInfo] = useState<{ roleLabel: string; dest: string } | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    const error = searchParams.get('error');
    if (error === 'denied') setErrorMessage('Access denied. You do not have permission to view that page.');
    if (error === 'account_inactive') setErrorMessage('This account is inactive. Please contact STWIS support.');
    if (error === 'google_auth_failed') setErrorMessage('Google sign-in could not be completed. Please try again.');
    if (error === 'google_email_missing') setErrorMessage('Google did not provide an email address for this account.');
    if (error === 'social_provider_disabled') setErrorMessage('Google sign-in is currently unavailable. Please try again later or use email and password.');
  }, [searchParams]);

  // If already authenticated, redirect automatically to their role's dashboard
  useEffect(() => {
    if (isAuthenticated && user) {
      const dest = getDashboardPath(user.role);
      router.push(dest);
    }
  }, [isAuthenticated, user, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');
    setPasswordResetRequired(false);
    setSuccessInfo(null);

    try {
      const res = await login({ email: email.trim(), password });
      if (res.success && res.user) {
        const canonicalRole = normalizeRole(res.user.role);
        const dest = getDashboardPath(res.user.role);

        let roleLabel = 'Customer Dashboard';
        if (canonicalRole === 'superadmin') roleLabel = 'Super Admin Control Center';
        else if (canonicalRole === 'admin') roleLabel = 'Admin Management Portal';
        else if (canonicalRole === 'partner') roleLabel = 'Partner Merchant Portal';

        setSuccessInfo({ roleLabel, dest });

        // Redirect to the role-specific dashboard
        setTimeout(() => {
          router.push(dest);
        }, 500);
      } else {
        setPasswordResetRequired(res.code === 'PASSWORD_RESET_REQUIRED');
        setErrorMessage(res.message || 'Invalid email or password');
        setLoading(false);
      }
    } catch {
      setErrorMessage('Could not complete login. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex justify-center mb-6">
          <Link href="/">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="Stwis Logo" className="h-10 w-auto object-contain cursor-pointer" />
          </Link>
        </div>

        <div className="bg-white rounded-3xl border border-slate-100 shadow-2xl shadow-slate-200/50 overflow-hidden">
          {/* Header */}
          <div className="px-8 pt-8 pb-6 border-b border-slate-100 text-center">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Sign In to STWIS
            </h1>
            <p className="text-slate-500 text-xs mt-1">
              One unified portal for Super Admins, Admins, Partners & Customers
            </p>
          </div>

          <div className="px-8 py-6 space-y-5">
            {errorMessage && (
              <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-rose-50 border border-rose-100 text-rose-700 text-xs font-medium">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <span>{errorMessage}</span>
                  {passwordResetRequired && <div className="mt-1"><Link href="/forgot-password" className="font-bold underline">Reset your password</Link></div>}
                </div>
              </div>
            )}

            {successInfo && (
              <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                <div>
                  <p className="font-semibold">Sign in verified!</p>
                  <p className="text-emerald-700 mt-0.5">Redirecting to {successInfo.roleLabel}...</p>
                </div>
              </div>
            )}

            {/* The Unified Form */}
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                  <input
                    type="email"
                    required
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading || !!successInfo}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Password
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-[11px] text-[#06392f] hover:underline font-medium"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading || !!successInfo}
                    className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !!successInfo}
                className="w-full py-3 px-4 rounded-2xl bg-[#06392f] hover:bg-[#03241e] text-white font-bold text-xs sm:text-sm shadow-lg shadow-[#06392f]/20 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Role indicator badges */}
            <div className="pt-2 border-t border-slate-100">
              <p className="text-[11px] text-slate-400 text-center mb-2 font-medium">Automatic role-based routing for:</p>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="flex items-center gap-1.5 p-2 rounded-xl bg-violet-50 text-violet-700 font-semibold border border-violet-100">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>Super Admin</span>
                </div>
                <div className="flex items-center gap-1.5 p-2 rounded-xl bg-emerald-50 text-emerald-700 font-semibold border border-emerald-100">
                  <Users className="w-3.5 h-3.5 shrink-0" />
                  <span>Admin</span>
                </div>
                <div className="flex items-center gap-1.5 p-2 rounded-xl bg-amber-50 text-amber-700 font-semibold border border-amber-100">
                  <Handshake className="w-3.5 h-3.5 shrink-0" />
                  <span>Partner</span>
                </div>
                <div className="flex items-center gap-1.5 p-2 rounded-xl bg-blue-50 text-blue-700 font-semibold border border-blue-100">
                  <Store className="w-3.5 h-3.5 shrink-0" />
                  <span>Customer</span>
                </div>
              </div>
            </div>

            {/* Social Logins */}
            {(socialProviders.google || socialProviders.facebook) && <div className="pt-2">
              <div className="relative my-3">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-100" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-white px-3 text-slate-400">or continue with</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={loginWithGoogle}
                  className={`${socialProviders.google ? '' : 'hidden'} flex items-center justify-center gap-2 py-2 px-3 rounded-2xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition`}
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  Google
                </button>
                <button
                  type="button"
                  onClick={loginWithFacebook}
                  className={`${socialProviders.facebook ? '' : 'hidden'} flex items-center justify-center gap-2 py-2 px-3 rounded-2xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition`}
                >
                  <svg className="w-4 h-4 fill-[#1877F2]" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                  Facebook
                </button>
              </div>
              <p className="mt-3 text-center text-[11px] leading-5 text-slate-500">
                By continuing, you agree to our{' '}
                <Link href="/terms-of-service" className="font-bold text-[#06392f] hover:underline">Terms of Service</Link>{' '}
                and acknowledge our{' '}
                <Link href="/privacy-policy" className="font-bold text-[#06392f] hover:underline">Privacy Policy</Link>.
              </p>
            </div>}

            {/* Footer links */}
            <div className="pt-2 text-center text-xs text-slate-500">
              Don&apos;t have an account?{' '}
              <Link href="/register" className="text-[#06392f] font-bold hover:underline">
                Create Account
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#06392f]" />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
