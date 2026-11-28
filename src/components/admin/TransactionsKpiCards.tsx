'use client';

import React from 'react';
import { Transaction } from '@/types';
import { DollarSign, CheckCircle2, Clock, AlertTriangle, TrendingUp } from 'lucide-react';

interface TransactionsKpiCardsProps {
  transactions: Transaction[];
}

export const TransactionsKpiCards: React.FC<TransactionsKpiCardsProps> = ({ transactions }) => {
  const totalVolume = transactions
    .filter((t) => t.status.toUpperCase() === 'PAID')
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

  const totalFees = transactions
    .filter((t) => t.status.toUpperCase() === 'PAID')
    .reduce((sum, t) => sum + (Number(t.fee) || 0), 0);

  const paidCount = transactions.filter((t) => t.status.toUpperCase() === 'PAID').length;
  const pendingCount = transactions.filter((t) => t.status.toUpperCase() === 'PENDING').length;
  const failedCount = transactions.filter((t) => t.status.toUpperCase() === 'FAILED').length;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {/* 1. Total Settled Volume */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-2xs">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Settled Volume</span>
          <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
            <DollarSign className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2 text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          ${totalVolume.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>
        <div className="mt-1 flex items-center gap-1 text-[11px] text-emerald-700 font-semibold">
          <TrendingUp className="w-3 h-3" />
          <span>${totalFees.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} gateway fees</span>
        </div>
      </div>

      {/* 2. Successful Transactions */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-2xs">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Successful</span>
          <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2 text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          {paidCount}
        </div>
        <div className="mt-1 text-[11px] text-slate-400 font-medium">
          Cleared customer payments
        </div>
      </div>

      {/* 3. Pending Payments */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-2xs">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Pending</span>
          <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
            <Clock className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2 text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          {pendingCount}
        </div>
        <div className="mt-1 text-[11px] text-amber-600 font-medium">
          Awaiting confirmation
        </div>
      </div>

      {/* 4. Failed / Issues */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-2xs">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Failed / Cancelled</span>
          <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center font-bold">
            <AlertTriangle className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2 text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          {failedCount}
        </div>
        <div className="mt-1 text-[11px] text-rose-600 font-medium">
          Declined or cancelled
        </div>
      </div>
    </div>
  );
};
