'use client';

import React from 'react';
import { Transaction } from '@/types';
import { 
  X, 
  Receipt, 
  User, 
  Mail, 
  Phone, 
  CreditCard, 
  ArrowUpRight, 
  Calendar, 
  Hash, 
  Printer 
} from 'lucide-react';
import Link from 'next/link';
import { formatNaira } from '@/lib/currency';

interface TransactionDetailsModalProps {
  transaction: Transaction | null;
  isOpen: boolean;
  onClose: () => void;
}

export const TransactionDetailsModal: React.FC<TransactionDetailsModalProps> = ({
  transaction,
  isOpen,
  onClose,
}) => {
  if (!isOpen || !transaction) return null;

  const isPaid = transaction.status.toUpperCase() === 'PAID';
  const isPending = transaction.status.toUpperCase() === 'PENDING';
  const isFailed = transaction.status.toUpperCase() === 'FAILED';

  const amountNum = Number(transaction.amount) || 0;
  const feeNum = Number(transaction.fee) || 0;
  const netNum = Math.max(0, amountNum - feeNum);

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div 
        className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-[#06392f] flex items-center justify-center font-bold">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  Transaction Receipt
                </h3>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                    isPaid
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      : isPending
                      ? 'bg-amber-100 text-amber-800 border border-amber-200'
                      : 'bg-rose-100 text-rose-800 border border-rose-200'
                  }`}
                >
                  {transaction.status}
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                {transaction.reference}
              </p>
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

        {/* Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1 text-slate-700 text-xs sm:text-sm">
          {/* Main Amount Card */}
          <div className="bg-linear-to-br from-emerald-50 via-teal-50/40 to-slate-50 border border-emerald-200/70 rounded-2xl p-5 text-center">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800/80">
              Total Amount Settled
            </span>
            <div className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mt-1">
              {formatNaira(amountNum, { decimals: 2 })}
            </div>
            <div className="mt-2 flex items-center justify-center gap-4 text-xs font-medium text-slate-500">
              <span>Fee: <strong className="text-slate-700">{formatNaira(feeNum, { decimals: 2 })}</strong></span>
              <span>•</span>
              <span>Net: <strong className="text-emerald-700">{formatNaira(netNum, { decimals: 2 })}</strong></span>
            </div>
          </div>

          {/* Payment & Gateway Information */}
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 space-y-3">
            <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5" /> Payment & Gateway Info
            </h4>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Method</span>
                <span className="font-semibold text-slate-800">{transaction.payment_method || 'Online'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Transaction Type</span>
                <span className="font-semibold text-slate-800">{transaction.type || 'Purchase'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Gateway Ref</span>
                <span className="font-mono text-slate-700 text-[11px] break-all">{transaction.gateway_reference || 'N/A'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Timestamp</span>
                <span className="font-medium text-slate-700">
                  {transaction.created_at ? new Date(transaction.created_at).toLocaleString() : 'N/A'}
                </span>
              </div>
            </div>
          </div>

          {/* Customer Details */}
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 space-y-3">
            <h4 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <User className="w-3.5 h-3.5" /> Customer Details
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="flex items-center gap-2 text-slate-800 font-semibold">
                <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{transaction.customer_name || 'Anonymous Customer'}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{transaction.customer_email || 'No email provided'}</span>
              </div>
              {transaction.customer_phone && (
                <div className="flex items-center gap-2 text-slate-600">
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{transaction.customer_phone}</span>
                </div>
              )}
            </div>
          </div>

          {/* Linked Order */}
          {transaction.order_no && (
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-200/70">
              <div className="flex items-center gap-2.5">
                <Hash className="w-4 h-4 text-[#06392f]" />
                <div>
                  <span className="text-[10px] uppercase font-bold text-emerald-900/70 block">Linked Order</span>
                  <span className="font-bold text-slate-900 text-xs">{transaction.order_no}</span>
                </div>
              </div>
              <Link
                href="/admin/orders"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#06392f] hover:underline cursor-pointer"
              >
                <span>View Order</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 transition cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-slate-500" />
            <span>Print Receipt</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-[#06392f] hover:bg-[#07473b] transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
