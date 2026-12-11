'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Mail, MessageCircle } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

export function SupportLinks({ className = '' }: { className?: string }) {
  const { user } = useAuth();
  const [contact, setContact] = useState<{ email: string; whatsapp: { enabled: boolean; number: string | null } } | null>(null);

  useEffect(() => {
    api.getSupportContact().then((response) => {
      if (response.success && response.data) setContact(response.data);
    }).catch(() => undefined);
  }, []);

  const message = useMemo(() => [
    'Hello STWIS Support,', '', 'I need assistance with my account.', '',
    `Name: ${user?.name || 'STWIS customer'}`,
    `Email: ${user?.email || 'Not provided'}`,
    `Account type: ${user?.role?.toLowerCase().includes('partner') ? 'Partner' : 'Customer'}`,
    '', 'Please advise on the next steps.',
  ].join('\n'), [user?.email, user?.name, user?.role]);
  const emailHref = `mailto:${contact?.email || 'support@stwis.com'}?subject=${encodeURIComponent('STWIS Support Request')}&body=${encodeURIComponent(message)}`;
  const whatsappHref = contact?.whatsapp.number ? `https://wa.me/${contact.whatsapp.number}?text=${encodeURIComponent(message)}` : null;

  return (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 ${className}`}>
      <a href={emailHref} className="inline-flex items-center gap-1.5 hover:text-[#06392f]"><Mail className="h-3.5 w-3.5" /> Email support</a>
      {whatsappHref && <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-[#06392f]"><MessageCircle className="h-3.5 w-3.5" /> WhatsApp support</a>}
    </div>
  );
}
