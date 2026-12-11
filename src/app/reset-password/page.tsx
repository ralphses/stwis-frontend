'use client';

import Link from 'next/link';
import { Suspense } from 'react';
import { FormEvent, useMemo, useState } from 'react';
import { AlertCircle, ArrowLeft, CheckCircle2, LockKeyhole } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = useMemo(() => searchParams.get('token') || '', [searchParams]);
  const email = useMemo(() => searchParams.get('email') || '', [searchParams]);
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setMessage('');

    if (!token || !email) {
      setError('This reset link is incomplete. Please request a new password reset link.');
      return;
    }

    if (password !== confirmation) {
      setError('The passwords do not match.');
      return;
    }

    setLoading(true);
    const response = await api.resetPassword({
      token,
      email,
      password,
      password_confirmation: confirmation,
    });

    if (response.success) {
      setMessage(response.message || 'Password reset successfully. You can now sign in.');
      setPassword('');
      setConfirmation('');
    } else {
      setError(response.message || 'The reset link is invalid or has expired.');
    }

    setLoading(false);
  };

  const invalidLink = !token || !email;

  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">
      <section className="w-full max-w-md rounded-3xl bg-white border border-slate-100 shadow-xl p-8">
        <Link href="/login" className="inline-flex items-center gap-2 text-xs font-semibold text-[#06392f] hover:underline mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to sign in
        </Link>
        <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-[#06392f] flex items-center justify-center mb-5">
          <LockKeyhole className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-black text-slate-900">Create a new password</h1>
        <p className="text-sm text-slate-500 mt-2">Choose a new password to enable email and password sign-in.</p>

        {error && <div role="alert" className="mt-5 p-3 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 text-xs flex gap-2"><AlertCircle className="w-4 h-4 shrink-0" />{error}</div>}
        {message && <div role="status" className="mt-5 p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs flex gap-2"><CheckCircle2 className="w-4 h-4 shrink-0" />{message}</div>}

        {!invalidLink && !message && (
          <form onSubmit={submit} className="mt-6 space-y-4">
            <input
              required
              minLength={8}
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="New password"
              autoComplete="new-password"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm"
            />
            <input
              required
              minLength={8}
              type="password"
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              placeholder="Confirm new password"
              autoComplete="new-password"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm"
            />
            <button disabled={loading} className="w-full py-3 rounded-xl bg-[#06392f] text-white font-semibold text-sm disabled:opacity-50">
              {loading ? 'Saving…' : 'Reset password'}
            </button>
          </form>
        )}

        {(invalidLink || message || error) && (
          <Link href="/forgot-password" className="inline-block mt-6 text-sm font-semibold text-[#06392f] hover:underline">
            Request a new reset link
          </Link>
        )}
      </section>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12" />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
