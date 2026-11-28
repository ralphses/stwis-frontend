'use client';

import React from 'react';
import { DollarSign, ShoppingCart, Clock, CheckCircle2, TrendingUp } from 'lucide-react';
import { Order } from '@/types';

interface OrdersKpiCardsProps {
  orders: Order[];
}

export const OrdersKpiCards: React.FC<OrdersKpiCardsProps> = ({ orders }) => {
  const totalCount = orders.length;
  const pendingCount = orders.filter((o) => o.order_status?.toLowerCase() === 'pending').length;
  const processingCount = orders.filter((o) => o.order_status?.toLowerCase() === 'processing').length;
  const deliveredCount = orders.filter((o) => o.order_status?.toLowerCase() === 'delivered').length;
  const totalRevenue = orders.reduce((acc, curr) => {
    if (curr.order_status?.toLowerCase() !== 'cancelled') {
      const val = typeof curr.total_price === 'string' ? parseFloat(curr.total_price) : Number(curr.total_price);
      return acc + (isNaN(val) ? 0 : val);
    }
    return acc;
  }, 0);

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
      {/* Revenue */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col justify-between">
        <div className="flex justify-between items-start mb-2">
          <p className="text-slate-500 text-[11px] sm:text-xs font-semibold">Total Revenue</p>
          <div className="p-1.5 sm:p-2 bg-emerald-50 text-emerald-700 rounded-lg sm:rounded-xl">
            <DollarSign className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
        </div>
        <div>
          <h3 className="text-base sm:text-2xl font-black text-slate-900 tracking-tight truncate">
            ₦{totalRevenue.toLocaleString('en-NG')}
          </h3>
          <p className="text-[10px] sm:text-[11px] text-emerald-600 font-semibold mt-0.5 flex items-center gap-1">
            <TrendingUp className="w-3 h-3 shrink-0" />
            <span className="truncate">{totalCount} orders</span>
          </p>
        </div>
      </div>

      {/* Total Orders */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col justify-between">
        <div className="flex justify-between items-start mb-2">
          <p className="text-slate-500 text-[11px] sm:text-xs font-semibold">All Orders</p>
          <div className="p-1.5 sm:p-2 bg-slate-100 text-slate-700 rounded-lg sm:rounded-xl">
            <ShoppingCart className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
        </div>
        <div>
          <h3 className="text-base sm:text-2xl font-black text-slate-900 tracking-tight">
            {totalCount}
          </h3>
          <p className="text-[10px] sm:text-[11px] text-slate-400 font-medium mt-0.5 truncate">
            Placed customer orders
          </p>
        </div>
      </div>

      {/* To Fulfill */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col justify-between">
        <div className="flex justify-between items-start mb-2">
          <p className="text-slate-500 text-[11px] sm:text-xs font-semibold">To Fulfill</p>
          <div className="p-1.5 sm:p-2 bg-amber-50 text-amber-700 rounded-lg sm:rounded-xl">
            <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
        </div>
        <div>
          <h3 className="text-base sm:text-2xl font-black text-slate-900 tracking-tight">
            {pendingCount + processingCount}
          </h3>
          <p className="text-[10px] sm:text-[11px] text-amber-600 font-medium mt-0.5 truncate">
            {pendingCount} Pending • {processingCount} Active
          </p>
        </div>
      </div>

      {/* Delivered */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col justify-between">
        <div className="flex justify-between items-start mb-2">
          <p className="text-slate-500 text-[11px] sm:text-xs font-semibold">Delivered</p>
          <div className="p-1.5 sm:p-2 bg-emerald-50 text-emerald-700 rounded-lg sm:rounded-xl">
            <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
        </div>
        <div>
          <h3 className="text-base sm:text-2xl font-black text-slate-900 tracking-tight">
            {deliveredCount}
          </h3>
          <p className="text-[10px] sm:text-[11px] text-emerald-600 font-medium mt-0.5 truncate">
            Fulfilled & completed
          </p>
        </div>
      </div>
    </div>
  );
};
