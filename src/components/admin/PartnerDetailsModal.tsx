'use client';

import React, { useState } from 'react';
import { PartnerRequest } from '@/types';
import {
  X,
  Building2,
  User as UserIcon,
  Mail,
  Phone,
  MapPin,
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  Boxes,
  ShieldCheck,
  FileText,
  Copy,
  Check,
  ExternalLink,
} from 'lucide-react';

interface PartnerDetailsModalProps {
  request: PartnerRequest | null;
  isOpen: boolean;
  onClose: () => void;
  onApprove: (request: PartnerRequest) => void;
  onReject: (request: PartnerRequest) => void;
  isProcessing?: boolean;
  isSuperAdmin?: boolean;
}

export const PartnerDetailsModal: React.FC<PartnerDetailsModalProps> = ({
  request,
  isOpen,
  onClose,
  onApprove,
  onReject,
  isProcessing = false,
  isSuperAdmin = false,
}) => {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  if (!isOpen || !request) return null;

  const copyToClipboard = (text: string, field: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const user = request.user;
  const userInitials = (user?.name || request.contact_name || 'PC')
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const formattedDate = request.created_at
    ? new Date(request.created_at).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Unknown date';

  const userMemberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-2xl shadow-2xl border border-slate-100 overflow-hidden max-h-[92vh] sm:max-h-[88vh] flex flex-col animate-in slide-in-from-bottom sm:slide-in-from-bottom-0 sm:zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Drag Indicator */}
        <div className="w-12 h-1 bg-slate-300 rounded-full mx-auto mt-2.5 mb-1 sm:hidden shrink-0" />

        {/* Modal Header */}
        <div className="p-4 sm:p-6 border-b border-slate-100 flex items-start justify-between bg-gradient-to-r from-slate-50 via-emerald-50/20 to-slate-50 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#06392f] text-white flex items-center justify-center font-bold text-lg shadow-sm shrink-0">
              <Building2 className="w-6 h-6 text-emerald-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-slate-900">{request.business_name}</h2>
                <span className="text-xs font-mono font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                  {request.reference}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">Partnership Application Dossier</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-200/60 transition"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 text-sm text-slate-700">
          {/* Status & Timestamp Banner */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-slate-50 rounded-xl border border-slate-200/70">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-medium">Application Status:</span>
              {request.status === 'APPROVED' ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <CheckCircle className="w-3 h-3 shrink-0" /> Approved Partner
                </span>
              ) : request.status === 'REJECTED' ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                  <XCircle className="w-3 h-3 shrink-0" /> Rejected
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                  <Clock className="w-3 h-3 shrink-0" /> Pending Review
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>Applied {formattedDate}</span>
            </div>
          </div>

          {/* Section: Applicant User Account Profile */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
              <div className="flex items-center gap-2">
                <UserIcon className="w-4 h-4 text-emerald-600" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Full User Account Details
                </h3>
              </div>
              {user ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  <ShieldCheck className="w-3 h-3" /> Linked Account
                </span>
              ) : (
                <span className="text-[11px] font-medium text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                  Guest Applicant
                </span>
              )}
            </div>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white flex items-center justify-center font-bold text-base shadow-xs shrink-0">
                {userInitials}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="text-base font-bold text-slate-900">
                    {user?.name || request.contact_name || 'Not provided'}
                  </h4>
                  {user?.role && (
                    <span className="text-[10px] font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                      Role: {user.role}
                    </span>
                  )}
                  {user?.status && (
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                        user.status.toLowerCase() === 'active'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {user.status}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 text-xs">
                  {/* User Email */}
                  <div className="flex items-center gap-2 text-slate-600 bg-slate-50 p-2 rounded-lg border border-slate-100">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate flex-1 font-medium">{user?.email || request.email || 'No email'}</span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(user?.email || request.email, 'user_email')}
                      className="text-slate-400 hover:text-slate-600 p-0.5"
                      title="Copy email"
                    >
                      {copiedField === 'user_email' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </div>

                  {/* User Phone */}
                  <div className="flex items-center gap-2 text-slate-600 bg-slate-50 p-2 rounded-lg border border-slate-100">
                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate flex-1 font-medium">{user?.phone || request.phone || 'No phone'}</span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(user?.phone || request.phone, 'user_phone')}
                      className="text-slate-400 hover:text-slate-600 p-0.5"
                      title="Copy phone"
                    >
                      {copiedField === 'user_phone' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </div>

                  {/* User Account ID & Reference */}
                  <div className="text-slate-500 bg-slate-50 p-2 rounded-lg border border-slate-100 font-mono text-[11px]">
                    <span className="text-slate-400 block text-[10px]">User Ref / ID</span>
                    <span className="font-semibold text-slate-700">
                      {user?.reference ? `${user.reference} (#${user.id})` : `User #${request.user_id || 'N/A'}`}
                    </span>
                  </div>

                  {/* Registered Date */}
                  <div className="text-slate-500 bg-slate-50 p-2 rounded-lg border border-slate-100 text-[11px]">
                    <span className="text-slate-400 block text-[10px]">Member Since</span>
                    <span className="font-semibold text-slate-700">{userMemberSince || 'N/A'}</span>
                  </div>
                </div>

                {user?.address && (
                  <div className="flex items-start gap-1.5 text-xs text-slate-600 mt-2 bg-slate-50 p-2 rounded-lg border border-slate-100">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-slate-700 font-semibold">User Profile Address:</strong> {user.address}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Section: Partnership Contact & Business Details */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <Building2 className="w-4 h-4 text-emerald-600" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Application Contact & Business Information
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-slate-400 block text-[11px]">Representative / Contact Name</span>
                <span className="font-bold text-slate-800 text-sm">{request.contact_name}</span>
              </div>

              <div>
                <span className="text-slate-400 block text-[11px]">Company / Business Name</span>
                <span className="font-bold text-slate-800 text-sm">{request.business_name}</span>
              </div>

              {/* Direct email link */}
              <div>
                <span className="text-slate-400 block text-[11px]">Applicant Email</span>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <a
                    href={`mailto:${request.email}`}
                    className="font-semibold text-emerald-700 hover:text-emerald-800 underline flex items-center gap-1"
                  >
                    {request.email}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(request.email, 'app_email')}
                    className="text-slate-400 hover:text-slate-600 p-0.5 ml-1"
                    title="Copy"
                  >
                    {copiedField === 'app_email' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
              </div>

              {/* Direct phone link */}
              <div>
                <span className="text-slate-400 block text-[11px]">Applicant Phone</span>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <a
                    href={`tel:${request.phone}`}
                    className="font-semibold text-slate-800 hover:text-emerald-700 flex items-center gap-1"
                  >
                    {request.phone}
                  </a>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(request.phone, 'app_phone')}
                    className="text-slate-400 hover:text-slate-600 p-0.5 ml-1"
                    title="Copy"
                  >
                    {copiedField === 'app_phone' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Business Address */}
            <div className="pt-2 border-t border-slate-100">
              <span className="text-slate-400 block text-[11px] mb-1">Business Premises Address</span>
              <div className="flex items-start gap-2 text-xs text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-200/60">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>{request.business_address}</span>
              </div>
            </div>

            {/* Product Categories */}
            <div className="pt-2 border-t border-slate-100">
              <span className="text-slate-400 block text-[11px] mb-1.5">Product Categories Applied For</span>
              <div className="flex flex-wrap gap-1.5">
                {request.product_categories && request.product_categories.length > 0 ? (
                  request.product_categories.map((cat, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200"
                    >
                      <Boxes className="w-3.5 h-3.5 text-emerald-600" />
                      {cat}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-400 italic">No specific categories specified</span>
                )}
              </div>
            </div>

            {/* Description / Proposal Note */}
            {request.description && (
              <div className="pt-2 border-t border-slate-100">
                <span className="text-slate-400 block text-[11px] mb-1">Partnership Proposal / Cover Note</span>
                <div className="flex items-start gap-2 text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-200/60">
                  <FileText className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <p className="whitespace-pre-line leading-relaxed">{request.description}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 border-t border-slate-100 bg-slate-50/80 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-slate-500">
            {request.status === 'PENDING' ? (
              <span className="text-amber-600 font-medium">Pending administrator review</span>
            ) : (
              <span>Decision recorded</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl transition cursor-pointer"
            >
              Close
            </button>

            {request.status === 'PENDING' && (
              <>
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => onReject(request)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition disabled:opacity-50 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  Reject
                </button>

                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => onApprove(request)}
                  className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs transition disabled:opacity-50 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  Approve Application
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
