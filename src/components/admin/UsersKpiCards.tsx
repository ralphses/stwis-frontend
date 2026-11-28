'use client';

import React from 'react';
import { Users, UserCheck, ShieldCheck, UserX } from 'lucide-react';
import { User } from '@/types';

interface UsersKpiCardsProps {
  users: User[];
}

export const UsersKpiCards: React.FC<UsersKpiCardsProps> = ({ users }) => {
  const totalCount = users.length;

  const activeCustomersCount = users.filter((u) => {
    const isCustomer = !u.role || u.role.toLowerCase() === 'customer';
    const isActive = !u.status || u.status.toLowerCase() === 'active';
    return isCustomer && isActive;
  }).length;

  const adminsCount = users.filter((u) => {
    const role = (u.role || '').toLowerCase();
    return role.includes('admin');
  }).length;

  const suspendedCount = users.filter((u) => {
    return (u.status || '').toLowerCase() === 'suspended';
  }).length;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
      {/* Total Users */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col justify-between">
        <div className="flex justify-between items-start mb-2">
          <p className="text-slate-500 text-[11px] sm:text-xs font-semibold">Total Accounts</p>
          <div className="p-1.5 sm:p-2 bg-emerald-50 text-emerald-700 rounded-lg sm:rounded-xl">
            <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
        </div>
        <div>
          <h3 className="text-base sm:text-2xl font-black text-slate-900 tracking-tight">
            {totalCount}
          </h3>
          <p className="text-[10px] sm:text-[11px] text-slate-400 font-medium mt-0.5 truncate">
            Registered accounts
          </p>
        </div>
      </div>

      {/* Active Customers */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col justify-between">
        <div className="flex justify-between items-start mb-2">
          <p className="text-slate-500 text-[11px] sm:text-xs font-semibold">Active Customers</p>
          <div className="p-1.5 sm:p-2 bg-emerald-50 text-emerald-700 rounded-lg sm:rounded-xl">
            <UserCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
        </div>
        <div>
          <h3 className="text-base sm:text-2xl font-black text-slate-900 tracking-tight">
            {activeCustomersCount}
          </h3>
          <p className="text-[10px] sm:text-[11px] text-emerald-600 font-semibold mt-0.5 truncate">
            Verified shoppers
          </p>
        </div>
      </div>

      {/* Admin Staff */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col justify-between">
        <div className="flex justify-between items-start mb-2">
          <p className="text-slate-500 text-[11px] sm:text-xs font-semibold">Staff & Admins</p>
          <div className="p-1.5 sm:p-2 bg-purple-50 text-purple-700 rounded-lg sm:rounded-xl">
            <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
        </div>
        <div>
          <h3 className="text-base sm:text-2xl font-black text-slate-900 tracking-tight">
            {adminsCount}
          </h3>
          <p className="text-[10px] sm:text-[11px] text-purple-600 font-medium mt-0.5 truncate">
            Management team
          </p>
        </div>
      </div>

      {/* Suspended */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col justify-between">
        <div className="flex justify-between items-start mb-2">
          <p className="text-slate-500 text-[11px] sm:text-xs font-semibold">Suspended</p>
          <div className="p-1.5 sm:p-2 bg-rose-50 text-rose-700 rounded-lg sm:rounded-xl">
            <UserX className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
        </div>
        <div>
          <h3 className="text-base sm:text-2xl font-black text-slate-900 tracking-tight">
            {suspendedCount}
          </h3>
          <p className="text-[10px] sm:text-[11px] text-rose-600 font-medium mt-0.5 truncate">
            Restricted access
          </p>
        </div>
      </div>
    </div>
  );
};
