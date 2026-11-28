'use client';

import React from 'react';
import Link from 'next/link';
import { Category } from '@/types';
import { Smartphone, Laptop, Tv, Watch, Headphones, Layers } from 'lucide-react';

interface CategorySliderProps {
  categories: Category[];
}

export const CategorySlider: React.FC<CategorySliderProps> = ({ categories }) => {
  if (!categories || categories.length === 0) return null;

  const getIcon = (name: string) => {
    const lower = name.toLowerCase();
    if (lower.includes('phone') || lower.includes('mobile')) return <Smartphone className="w-6 h-6" />;
    if (lower.includes('laptop') || lower.includes('computer')) return <Laptop className="w-6 h-6" />;
    if (lower.includes('tv') || lower.includes('screen')) return <Tv className="w-6 h-6" />;
    if (lower.includes('watch')) return <Watch className="w-6 h-6" />;
    if (lower.includes('audio') || lower.includes('headphone')) return <Headphones className="w-6 h-6" />;
    return <Layers className="w-6 h-6" />;
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <span className="text-xs font-bold text-blue-600 tracking-wider uppercase">Collections</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Browse Categories</h2>
        </div>
        <Link href="/shop" className="text-xs sm:text-sm font-semibold text-blue-600 hover:text-blue-700 transition">
          View Catalog →
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {categories.slice(0, 6).map((cat) => (
          <Link
            key={cat.id || cat.reference}
            href={`/shop?category=${encodeURIComponent(cat.reference || cat.name)}`}
            className="group p-5 bg-white rounded-2xl border border-slate-200/80 hover:border-blue-500 hover:shadow-lg transition-all duration-300 flex flex-col items-center text-center justify-center space-y-3"
          >
            <div className="w-14 h-14 rounded-2xl bg-blue-50 group-hover:bg-blue-600 text-blue-600 group-hover:text-white transition duration-300 flex items-center justify-center shadow-xs">
              {getIcon(cat.name)}
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800 group-hover:text-blue-600 transition truncate max-w-[130px]">
                {cat.name}
              </h3>
              <span className="text-[11px] text-slate-400 font-medium">
                {cat.products_count ? `${cat.products_count} Items` : 'Shop now'}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};
