'use client';

import React from 'react';
import { 
  X, 
  Mail, 
  Phone, 
  MapPin, 
  ShieldCheck, 
  ShieldAlert, 
  CheckCircle2, 
  XCircle, 
  ShoppingBag, 
  Calendar, 
  Edit2, 
  Trash2,
  ExternalLink 
} from 'lucide-react';
import { User } from '@/types';

interface UserDetailsModalProps {
  user: User | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (user: User) => void;
  onDelete?: (user: User) => void;
  onToggleStatus: (user: User) => void;
  onChangeRole?: (user: User, newRole: string) => void;
}

export const UserDetailsModal: React.FC<UserDetailsModalProps> = ({
  user,
  isOpen,
  onClose,
  onEdit,
  onDelete,
  onToggleStatus,
  onChangeRole,
}) => {
  if (!isOpen || !user) return null;

  const initials = user.name
    ? user.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
    : 'U';
  const isAdmin = (user.role || '').toLowerCase().includes('admin');
  const isSuspended = (user.status || '').toLowerCase() === 'suspended';

  return (
    <div 
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-xl shadow-2xl border border-slate-100 overflow-hidden max-h-[94vh] sm:max-h-[90vh] flex flex-col animate-in slide-in-from-bottom sm:slide-in-from-bottom-0 sm:zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Grab Handle */}
        <div className="w-12 h-1 bg-slate-300 rounded-full mx-auto mt-2.5 mb-1 sm:hidden shrink-0" />

        {/* Modal Top Banner */}
        <div className="p-4 sm:p-6 border-b border-slate-100 flex items-start justify-between bg-slate-50/70 shrink-0">
          <div className="flex items-center gap-3">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-extrabold text-lg shrink-0 shadow-xs ${
              isAdmin 
                ? 'bg-purple-100 text-purple-800 border border-purple-200' 
                : 'bg-emerald-100 text-[#06392f] border border-emerald-200'
            }`}>
              {initials}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-slate-900">{user.name}</h2>
                <span className="text-[10px] text-slate-400 font-mono">#{user.id}</span>
              </div>
              <p className="text-xs text-slate-500">{user.email}</p>
              <div className="flex items-center gap-2 mt-1">
                {isAdmin ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200">
                    <ShieldCheck className="w-3 h-3" />
                    {user.role}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                    Customer Account
                  </span>
                )}

                {isSuspended ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                    <XCircle className="w-3 h-3" />
                    Suspended
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    <CheckCircle2 className="w-3 h-3" />
                    Active
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-xl transition cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 sm:space-y-5 flex-1 text-slate-700">
          {/* Quick Contact Bar */}
          <div className="grid grid-cols-2 gap-2">
            <a
              href={`mailto:${user.email}`}
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
            >
              <Mail className="w-3.5 h-3.5 text-[#06392f]" />
              <span>Send Email</span>
            </a>

            {user.phone ? (
              <a
                href={`tel:${user.phone}`}
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-emerald-50 border border-emerald-200/80 text-xs font-semibold text-[#06392f] hover:bg-emerald-100 transition"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call Phone</span>
              </a>
            ) : (
              <div className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-400">
                <Phone className="w-3.5 h-3.5 opacity-40" />
                <span>No Phone</span>
              </div>
            )}
          </div>

          {/* Account Profile Card */}
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-3">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Account Information</h3>
            
            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-200/60">
                <span className="text-slate-500">Account Reference</span>
                <span className="font-mono font-medium text-slate-800">{user.reference || `REF-${user.id}`}</span>
              </div>

              <div className="flex justify-between py-1 border-b border-slate-200/60">
                <span className="text-slate-500">Phone Number</span>
                <span className="font-semibold text-slate-800">{user.phone || 'Not provided'}</span>
              </div>

              <div className="flex justify-between py-1 border-b border-slate-200/60">
                <span className="text-slate-500">Shipping Address</span>
                <span className="font-semibold text-slate-800 text-right max-w-[240px] truncate">
                  {user.address || 'Lagos, Nigeria'}
                </span>
              </div>

              <div className="flex justify-between py-1">
                <span className="text-slate-500">Account Role</span>
                <span className="font-bold text-[#06392f]">{user.role || 'Customer'}</span>
              </div>
            </div>
          </div>

          {/* Quick Role Assignment & Access Level Control */}
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Role & Access Level Control</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">Define portal authorization. Customers are strictly restricted from the Admin Portal.</p>
              </div>
              <ShieldCheck className="w-4 h-4 text-[#06392f]" />
            </div>

            <div className="grid grid-cols-3 gap-2">
              {(['Customer', 'Admin', 'Super Admin'] as const).map((r) => {
                const isCurrent = (user.role || 'Customer').toLowerCase() === r.toLowerCase();
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => onChangeRole && onChangeRole(user, r)}
                    className={`py-2 px-2.5 rounded-xl text-xs font-bold transition flex flex-col items-center gap-1 border cursor-pointer ${
                      isCurrent
                        ? r === 'Customer'
                          ? 'bg-slate-800 text-white border-slate-900 shadow-xs'
                          : 'bg-[#06392f] text-white border-[#06392f] shadow-xs'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <span>{r}</span>
                    <span className="text-[9px] font-normal opacity-80">
                      {r === 'Customer' ? 'Public Only' : r === 'Admin' ? 'Admin Access' : 'Full Control'}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="text-[10px] text-slate-500 leading-tight">
              {isAdmin
                ? '✓ Administrators are authorized to sign in to the Admin Portal.'
                : '⚠ Customers are blocked from signing in to the Admin Portal even with valid passwords.'}
            </p>
          </div>


          {/* Activity / Orders Preview */}
          <div className="bg-emerald-50/50 rounded-2xl p-4 border border-emerald-100 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                <ShoppingBag className="w-3.5 h-3.5 text-[#06392f]" />
                Storefront Activity
              </h3>
              <span className="text-[10px] text-emerald-800 font-semibold bg-emerald-100 px-2 py-0.5 rounded-full">
                Active Buyer
              </span>
            </div>
            <p className="text-xs text-slate-600">
              This customer account can place orders, submit trade-in requests, and track nationwide express deliveries.
            </p>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="p-4 sm:p-6 border-t border-slate-100 flex items-center justify-between bg-slate-50/70 shrink-0">
          <button
            onClick={() => {
              onToggleStatus(user);
              onClose();
            }}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer border ${
              isSuspended
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
            }`}
          >
            {isSuspended ? 'Unsuspend Account' : 'Suspend Account'}
          </button>

          <div className="flex items-center gap-2">
            {onDelete && (
              <button
                onClick={() => {
                  onClose();
                  onDelete(user);
                }}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                <span>Delete</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 transition cursor-pointer"
            >
              Close
            </button>
            <button
              onClick={() => {
                onClose();
                onEdit(user);
              }}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#06392f] hover:bg-[#042820] transition shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Edit User</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
