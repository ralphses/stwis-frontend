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
  MapPin,
  Handshake
} from 'lucide-react';
import { User } from '@/types';

interface UsersTableProps {
  users: User[];
  canDelete?: boolean;
  onSelectUser: (user: User) => void;
  onEditUser: (user: User) => void;
  onToggleStatus: (user: User) => void;
  onDeleteUser: (user: User) => void;
}

export const UsersTable: React.FC<UsersTableProps> = ({
  users,
  canDelete = true,
  onSelectUser,
  onEditUser,
  onToggleStatus,
  onDeleteUser,
}) => {
  if (users.length === 0) {
    return (
      <div className="hidden md:flex flex-col items-center justify-center py-20 text-slate-400">
        <Users className="w-12 h-12 mb-3 opacity-30" />
        <p className="text-sm font-medium">No users found</p>
        <p className="text-xs mt-1">Try adjusting your search criteria or filters</p>
      </div>
    );
  }

  const getRoleBadge = (role?: string) => {
    const r = (role || 'Customer').toLowerCase();
    if (r.includes('super')) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
          <ShieldAlert className="w-3 h-3" />
          Super Admin
        </span>
      );
    }
    if (r.includes('partner')) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
          <Handshake className="w-3 h-3" />
          Partner
        </span>
      );
    }
    if (r.includes('admin')) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
          <ShieldCheck className="w-3 h-3" />
          Admin
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
        Customer
      </span>
    );
  };

  const getStatusBadge = (status?: string) => {
    const isSuspended = (status || '').toLowerCase() === 'suspended';
    if (isSuspended) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
          <XCircle className="w-3 h-3" />
          Suspended
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
        <CheckCircle2 className="w-3 h-3" />
        Active
      </span>
    );
  };

  return (
    <div className="hidden md:block overflow-x-auto">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-200">
            <th className="text-left py-3.5 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">User</th>
            <th className="text-left py-3.5 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Contact</th>
            <th className="text-left py-3.5 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Role</th>
            <th className="text-left py-3.5 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
            <th className="text-left py-3.5 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Location</th>
            <th className="text-right py-3.5 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {users.map((user) => {
            const initials = user.name
              ? user.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
              : 'U';
            const isAdmin = (user.role || '').toLowerCase().includes('admin');
            const isSuspended = (user.status || '').toLowerCase() === 'suspended';

            return (
              <tr 
                key={user.id}
                className="hover:bg-slate-50/80 transition group"
              >
                {/* User column */}
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-3">
                    <div 
                      onClick={() => onSelectUser(user)}
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 cursor-pointer shadow-2xs ${
                        isAdmin 
                          ? 'bg-purple-100 text-purple-800 border border-purple-200' 
                          : 'bg-emerald-100 text-[#06392f] border border-emerald-200'
                      }`}
                    >
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <p 
                        onClick={() => onSelectUser(user)}
                        className="font-bold text-slate-900 text-xs hover:text-[#06392f] cursor-pointer truncate max-w-[160px]"
                      >
                        {user.name}
                      </p>
                      <p className="text-[10px] text-slate-400 font-mono truncate max-w-[160px]">
                        {user.reference || `REF-${user.id}`}
                      </p>
                    </div>
                  </div>
                </td>

                {/* Contact column */}
                <td className="py-3.5 px-4">
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-1.5 text-xs text-slate-700 truncate max-w-[200px]">
                      <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                      <a href={`mailto:${user.email}`} className="truncate hover:underline">
                        {user.email}
                      </a>
                    </div>
                    {user.phone ? (
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                        <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                        <span>{user.phone}</span>
                      </div>
                    ) : (
                      <span className="text-[10px] text-slate-400 italic">No phone attached</span>
                    )}
                  </div>
                </td>

                {/* Role column */}
                <td className="py-3.5 px-4">
                  {getRoleBadge(user.role)}
                </td>

                {/* Status column */}
                <td className="py-3.5 px-4">
                  {getStatusBadge(user.status)}
                </td>

                {/* Location column */}
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-1.5 text-xs text-slate-600 max-w-[180px] truncate">
                    <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                    <span className="truncate">{user.address || 'Lagos, Nigeria'}</span>
                  </div>
                </td>

                {/* Actions column */}
                <td className="py-3.5 px-4 text-right">
                  <div className="flex items-center gap-1.5 justify-end">
                    <button
                      onClick={() => onSelectUser(user)}
                      title="View user details"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 border border-transparent hover:border-slate-200 transition cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => onEditUser(user)}
                      title="Edit user profile"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition cursor-pointer shadow-2xs"
                    >
                      <Edit2 className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Edit</span>
                    </button>

                    {canDelete && (
                      <button
                        onClick={() => onDeleteUser(user)}
                        title="Delete user account"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition cursor-pointer shadow-2xs"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                        <span>Delete</span>
                      </button>
                    )}

                    <button
                      onClick={() => onToggleStatus(user)}
                      title={isSuspended ? 'Unsuspend user' : 'Suspend user'}
                      className={`p-1.5 rounded-lg transition cursor-pointer border ${
                        isSuspended 
                          ? 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border-emerald-200' 
                          : 'text-amber-600 bg-amber-50 hover:bg-amber-100 border-amber-200'
                      }`}
                    >
                      {isSuspended ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
