'use client';

import React from 'react';
import { Transaction } from '@/types';
import { formatNaira } from '@/lib/currency';
import { 
  Receipt, 
  ExternalLink, 
  CreditCard, 
  Clock, 
  CheckCircle2, 
  AlertTriangle,
  ArrowRight
} from 'lucide-react';

interface TransactionsTableProps {
  transactions: Transaction[];
  onSelectTransaction: (transaction: Transaction) => void;
}

export const TransactionsTable: React.FC<TransactionsTableProps> = ({
  transactions,
  onSelectTransaction,
}) => {
  if (transactions.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-2xs">
        <div className="w-16 h-16 rounded-3xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
          <Receipt className="w-8 h-8" />
        </div>
        <h3 className="text-base font-bold text-slate-800">No Transactions Found</h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
          No payment transactions matched your filter criteria or search query.
        </p>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    const s = status.toUpperCase();
    if (s === 'PAID') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60">
          <CheckCircle2 className="w-3 h-3" />
          <span>Paid</span>
        </span>
      );
    }
    if (s === 'PENDING') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200/60">
          <Clock className="w-3 h-3" />
          <span>Pending</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200/60">
        <AlertTriangle className="w-3 h-3" />
        <span>Failed</span>
      </span>
    );
  };

  const getMethodBadge = (method?: string) => {
    const m = method || 'Online Card';
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700 border border-slate-200/60">
        <CreditCard className="w-3 h-3 text-slate-400" />
        <span>{m}</span>
      </span>
    );
  };

  return (
    <div className="space-y-3">
      {/* Desktop Table */}
      <div className="hidden md:block bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-5">Reference / Tx ID</th>
                <th className="py-3.5 px-4">Order #</th>
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Payment Method</th>
                <th className="py-3.5 px-4">Amount</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
              {transactions.map((tx) => {
                const amount = Number(tx.amount) || 0;
                return (
                  <tr
                    key={tx.id || tx.reference}
                    onClick={() => onSelectTransaction(tx)}
                    className="hover:bg-slate-50/80 transition cursor-pointer group"
                  >
                    {/* Reference */}
                    <td className="py-3.5 px-5">
                      <div className="font-mono font-bold text-slate-800 text-xs group-hover:text-[#06392f] transition">
                        {tx.reference}
                      </div>
                      <span className="text-[10px] text-slate-400 font-medium">
                        {tx.gateway_reference ? `GW: ${tx.gateway_reference.slice(0, 14)}...` : 'Direct'}
                      </span>
                    </td>

                    {/* Order No */}
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-slate-700 text-xs">
                        {tx.order_no || tx.order_reference || 'N/A'}
                      </span>
                    </td>

                    {/* Customer */}
                    <td className="py-3.5 px-4 max-w-[200px]">
                      <div className="font-semibold text-slate-900 truncate">
                        {tx.customer_name || 'Customer'}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {tx.customer_email || 'No email'}
                      </div>
                    </td>

                    {/* Payment Method */}
                    <td className="py-3.5 px-4">
                      {getMethodBadge(tx.payment_method)}
                    </td>

                    {/* Amount & Fee */}
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">
                        {formatNaira(amount, { decimals: 2 })}
                      </div>
                      {tx.fee ? (
                        <div className="text-[10px] text-slate-400">
                          Fee: {formatNaira(tx.fee, { decimals: 2 })}
                        </div>
                      ) : null}
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4">
                      {getStatusBadge(tx.status)}
                    </td>

                    {/* Date */}
                    <td className="py-3.5 px-4 text-slate-500 text-xs whitespace-nowrap">
                      {tx.created_at ? new Date(tx.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A'}
                    </td>

                    {/* Action */}
                    <td className="py-3.5 px-5 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectTransaction(tx);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-[#06392f] bg-emerald-50 hover:bg-emerald-100/80 transition cursor-pointer"
                      >
                        <span>Receipt</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Card List */}
      <div className="md:hidden space-y-3">
        {transactions.map((tx) => {
          const amount = Number(tx.amount) || 0;
          return (
            <div
              key={tx.id || tx.reference}
              onClick={() => onSelectTransaction(tx)}
              className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs space-y-3 active:scale-[0.99] transition cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-mono text-xs font-bold text-slate-900">{tx.reference}</span>
                  <span className="text-[11px] text-slate-400 block font-sans">
                    {tx.order_no ? `Order: ${tx.order_no}` : ''}
                  </span>
                </div>
                {getStatusBadge(tx.status)}
              </div>

              <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                <div>
                  <span className="font-semibold text-slate-800 block">{tx.customer_name || 'Customer'}</span>
                  <span className="text-[11px] text-slate-400">{tx.payment_method || 'Online Card'}</span>
                </div>
                <div className="text-right">
                  <span className="text-sm font-bold text-slate-900 block">
                    ${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {tx.created_at ? new Date(tx.created_at).toLocaleDateString() : ''}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
