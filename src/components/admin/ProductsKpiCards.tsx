'use client';

import React from 'react';
import { Package, CheckCircle2, AlertTriangle, DollarSign, Layers } from 'lucide-react';
import { Product } from '@/types';

interface ProductsKpiCardsProps {
  products: Product[];
}

export const ProductsKpiCards: React.FC<ProductsKpiCardsProps> = ({ products }) => {
  const totalCount = products.length;
  
  const inStockCount = products.filter((p) => {
    const qty = p.quantity ?? 10;
    return qty > 3;
  }).length;

  const lowStockCount = products.filter((p) => {
    const qty = p.quantity ?? 10;
    return qty <= 3;
  }).length;

  const totalInventoryValue = products.reduce((acc, curr) => {
    const priceNum = typeof curr.price === 'string' ? parseFloat(curr.price) : Number(curr.price);
    const qty = curr.quantity ?? 5;
    return acc + (isNaN(priceNum) ? 0 : priceNum * qty);
  }, 0);

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
      {/* Total Products */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col justify-between">
        <div className="flex justify-between items-start mb-2">
          <p className="text-slate-500 text-[11px] sm:text-xs font-semibold">Total Products</p>
          <div className="p-1.5 sm:p-2 bg-emerald-50 text-emerald-700 rounded-lg sm:rounded-xl">
            <Package className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
        </div>
        <div>
          <h3 className="text-base sm:text-2xl font-black text-slate-900 tracking-tight">
            {totalCount}
          </h3>
          <p className="text-[10px] sm:text-[11px] text-slate-400 font-medium mt-0.5 truncate">
            Active in catalog
          </p>
        </div>
      </div>

      {/* In Stock */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col justify-between">
        <div className="flex justify-between items-start mb-2">
          <p className="text-slate-500 text-[11px] sm:text-xs font-semibold">Healthy Stock</p>
          <div className="p-1.5 sm:p-2 bg-emerald-50 text-emerald-700 rounded-lg sm:rounded-xl">
            <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
        </div>
        <div>
          <h3 className="text-base sm:text-2xl font-black text-slate-900 tracking-tight">
            {inStockCount}
          </h3>
          <p className="text-[10px] sm:text-[11px] text-emerald-600 font-semibold mt-0.5 truncate">
            Ready for dispatch
          </p>
        </div>
      </div>

      {/* Low / Out of Stock */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col justify-between">
        <div className="flex justify-between items-start mb-2">
          <p className="text-slate-500 text-[11px] sm:text-xs font-semibold">Low Inventory</p>
          <div className="p-1.5 sm:p-2 bg-amber-50 text-amber-700 rounded-lg sm:rounded-xl">
            <AlertTriangle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
        </div>
        <div>
          <h3 className="text-base sm:text-2xl font-black text-slate-900 tracking-tight">
            {lowStockCount}
          </h3>
          <p className="text-[10px] sm:text-[11px] text-amber-600 font-medium mt-0.5 truncate">
            Needs restock
          </p>
        </div>
      </div>

      {/* Inventory Estimated Value */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col justify-between">
        <div className="flex justify-between items-start mb-2">
          <p className="text-slate-500 text-[11px] sm:text-xs font-semibold">Est. Asset Value</p>
          <div className="p-1.5 sm:p-2 bg-slate-100 text-slate-700 rounded-lg sm:rounded-xl">
            <DollarSign className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
        </div>
        <div>
          <h3 className="text-base sm:text-2xl font-black text-slate-900 tracking-tight truncate">
            ₦{totalInventoryValue.toLocaleString('en-NG')}
          </h3>
          <p className="text-[10px] sm:text-[11px] text-slate-400 font-medium mt-0.5 truncate">
            Combined product value
          </p>
        </div>
      </div>
    </div>
  );
};
