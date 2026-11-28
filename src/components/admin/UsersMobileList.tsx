'use client';

import React from 'react';
import { 
  Users, 
  Mail, 
  Phone, 
  Edit2, 
  Trash2, 
  Eye, 
  ShieldCheck, 
  ShieldAlert, 
  CheckCircle2, 
  XCircle,
  Handshake
} from 'lucide-react';
import { User } from '@/types';

interface UsersMobileListProps {
  users: User[];
  canDelete?: boolean;
  onSelectUser: (user: User) => void;
  onEditUser: (user: User) => void;
  onToggleStatus: (user: User) => void;
  onDeleteUser: (user: User) => void;
}

export const UsersMobileList: React.FC<UsersMobileListProps> = ({
  users,
  canDelete = true,
  onSelectUser,
  onEditUser,
  onToggleStatus,
  onDeleteUser,
}) => {
  if (users.length === 0) {
    return (
      <div className="md:hidden flex flex-col items-center justify-center py-16 text-slate-400">
        <Users className="w-10 h-10 mb-3 opacity-30" />
        <p className="text-sm font-medium">No users found</p>
        <p className="text-xs mt-1">Try adjusting your search or filters</p>
      </div>
    );
  }

  const getRoleBadge = (role?: string) => {
    const r = (role || 'Customer').toLowerCase();
    if (r.includes('super')) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
          <ShieldAlert className="w-2.5 h-2.5" />
          Super Admin
        </span>
      );
    }
    if (r.includes('partner')) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
          <Handshake className="w-2.5 h-2.5" />
          Partner
        </span>
      );
    }
    if (r.includes('admin')) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
          <ShieldCheck className="w-2.5 h-2.5" />
          Admin
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
        Customer
      </span>
    );
  };

  const getStatusBadge = (status?: string) => {
    const isSuspended = (status || '').toLowerCase() === 'suspended';
    if (isSuspended) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
          <XCircle className="w-2.5 h-2.5" />
          Suspended
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
        <CheckCircle2 className="w-2.5 h-2.5" />
        Active
      </span>
    );
  };

  return (
    <div className="md:hidden space-y-3">
      {users.map((user) => {
        const initials = user.name
          ? user.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
          : 'U';
        const isSuspended = (user.status || '').toLowerCase() === 'suspended';
        const isAdmin = (user.role || '').toLowerCase().includes('admin');

        return (
          <div
            key={user.id}
            className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-3"
          >
            {/* Top row: Avatar + Name + Badges */}
            <div className="flex items-start gap-3">
              <div 
                onClick={() => onSelectUser(user)}
                className={`w-11 h-11 rounded-2xl flex items-center justify-center font-bold text-sm shrink-0 cursor-pointer shadow-2xs ${
                  isAdmin 
                    ? 'bg-purple-100 text-purple-800 border border-purple-200' 
                    : 'bg-emerald-100 text-[#06392f] border border-emerald-200'
                }`}
              >
                {initials}
              </div>

              <div className="flex-1 min-w-0">
                <div 
                  onClick={() => onSelectUser(user)}
                  className="flex items-center justify-between gap-1 cursor-pointer"
                >
                  <p className="font-bold text-slate-900 text-sm truncate">{user.name}</p>
                  <span className="text-[10px] text-slate-400 font-mono">#{user.id}</span>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap mt-1">
                  {getRoleBadge(user.role)}
                  {getStatusBadge(user.status)}
                </div>
              </div>
            </div>

            {/* Contact details */}
            <div className="bg-white rounded-xl p-2.5 border border-slate-200/60 space-y-1.5 text-xs text-slate-600">
              <div className="flex items-center gap-2 truncate">
                <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <a 
                  href={`mailto:${user.email}`} 
                  className="truncate text-slate-700 hover:text-[#06392f] hover:underline"
                >
                  {user.email}
                </a>
              </div>
              {user.phone && (
                <div className="flex items-center gap-2 truncate">
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <a 
                    href={`tel:${user.phone}`} 
                    className="truncate font-medium text-slate-700 hover:text-[#06392f]"
                  >
                    {user.phone}
                  </a>
                </div>
              )}
            </div>

            {/* Quick Action Buttons */}
            <div className="flex items-center gap-2 pt-0.5">
              <button
                onClick={() => onSelectUser(user)}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 transition cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5 text-slate-500" />
                Details
              </button>

              <button
                onClick={() => onEditUser(user)}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold text-[#06392f] bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 transition cursor-pointer"
              >
                <Edit2 className="w-3.5 h-3.5" />
                Edit
              </button>

              <button
                onClick={() => onToggleStatus(user)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer border ${
                  isSuspended
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                    : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                }`}
                title={isSuspended ? 'Activate account' : 'Suspend account'}
              >
                {isSuspended ? 'Unsuspend' : 'Suspend'}
              </button>

              {canDelete && (
                <button
                  onClick={() => onDeleteUser(user)}
                  className="p-2 rounded-xl text-rose-600 bg-rose-50 border border-rose-200 hover:bg-rose-100 transition cursor-pointer"
                  title="Delete user"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
