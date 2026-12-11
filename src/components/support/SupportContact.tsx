'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Mail, MessageCircle } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

interface SupportContactProps {
  orderReference?: string;
  variant?: 'light' | 'dark';
  className?: string;
}

export function SupportContact({ orderReference, variant = 'light', className = '' }: SupportContactProps) {
  const { user } = useAuth();
  const [contact, setContact] = useState<{ email: string; whatsapp: { enabled: boolean; number: string | null } } | null>(null);

  useEffect(() => {
    api.getSupportContact().then((response) => {
      if (response.success && response.data) setContact(response.data);
    }).catch(() => undefined);
  }, []);

  const name = user?.name || 'STWIS customer';
  const email = user?.email || 'Not provided';
  const accountType = user?.role?.toLowerCase().includes('partner') ? 'Partner' : 'Customer';
  const message = useMemo(() => [
    'Hello STWIS Support,',
    '',
    'I need assistance with my account.',
    '',
    `Name: ${name}`,
    `Email: ${email}`,
    `Account type: ${accountType}`,
    ...(orderReference ? [`Order number: ${orderReference}`] : []),
    '',
    'Please advise on the next steps.',
  ].join('\n'), [accountType, email, name, orderReference]);

  const emailHref = `mailto:${contact?.email || 'support@stwis.com'}?subject=${encodeURIComponent('STWIS Support Request')}&body=${encodeURIComponent(message)}`;
  const whatsappHref = contact?.whatsapp.number
    ? `https://wa.me/${contact.whatsapp.number}?text=${encodeURIComponent(message)}`
    : null;
  const dark = variant === 'dark';

  return (
    <section className={`rounded-2xl border p-4 ${dark ? 'border-slate-700 bg-slate-800/80 text-white' : 'border-slate-200 bg-white text-slate-900'} ${className}`} aria-label="Contact support">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-bold">Need help?</h2>
          <p className={`mt-1 text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>Contact STWIS support by email or WhatsApp.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={emailHref} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-emerald-800 transition hover:bg-emerald-50">
            <Mail className="h-3.5 w-3.5" /> Email support
          </a>
          {whatsappHref && (
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#1fba59]">
              <MessageCircle className="h-3.5 w-3.5" /> WhatsApp support
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
