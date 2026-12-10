'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { AlertCircle, ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { api } from '@/lib/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');
    const response = await api.forgotPassword(email.trim());
    if (response.success) setMessage(response.message || 'Check your email for password reset instructions.');
    else setError(response.message || 'Unable to request a password reset.');
    setLoading(false);
  };

  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">
      <section className="w-full max-w-md rounded-3xl bg-white border border-slate-100 shadow-xl p-8">
        <Link href="/login" className="inline-flex items-center gap-2 text-xs font-semibold text-[#06392f] hover:underline mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to sign in
        </Link>
        <h1 className="text-2xl font-black text-slate-900">Reset your password</h1>
        <p className="text-sm text-slate-500 mt-2">Enter your account email. Google-only accounts can use this to enable password login.</p>
        {error && <div className="mt-5 p-3 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 text-xs flex gap-2"><AlertCircle className="w-4 h-4 shrink-0" />{error}</div>}
        {message && <div className="mt-5 p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs flex gap-2"><CheckCircle2 className="w-4 h-4 shrink-0" />{message}</div>}
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div className="relative">
            <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm" />
          </div>
          <button disabled={loading} className="w-full py-3 rounded-xl bg-[#06392f] text-white font-semibold text-sm disabled:opacity-50">
            {loading ? 'Sending…' : 'Send reset instructions'}
          </button>
        </form>
      </section>
    </main>
  );
}
