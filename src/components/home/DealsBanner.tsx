'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export const DealsBanner: React.FC = () => {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="relative overflow-hidden bg-gradient-to-r from-[#edf6f2] via-[#e5f3ed] to-[#edf7f3] border border-emerald-200/60 rounded-3xl p-6 sm:p-10 lg:p-12 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-center">
          {/* Left Content */}
          <div className="md:col-span-6 space-y-4">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-700 text-white text-[10px] sm:text-xs font-bold uppercase tracking-wider">
              LIMITED STOCK
            </span>

            <h2 className="font-serif-display text-2xl sm:text-4xl lg:text-5xl text-slate-900 tracking-tight leading-tight">
              Today&apos;s Product Deals
            </h2>

            <p className="text-slate-600 text-xs sm:text-sm md:text-base leading-relaxed max-w-md">
              Premium products. Amazing prices. Don&apos;t miss out.
            </p>

            <div className="pt-2">
              <Link
                href="/shop?deals=true"
                className="inline-flex items-center gap-2 bg-[#0a382f] hover:bg-[#062922] text-white text-xs sm:text-sm font-semibold px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl transition shadow-2xs group"
              >
                <span>Shop Deals</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          </div>

          {/* Right Visual with Floating "Up to 30% OFF" Badge */}
          <div className="md:col-span-6 relative flex items-center justify-center">
            {/* Floating Circular Badge */}
            <div className="absolute top-2 right-2 sm:top-4 sm:right-6 z-20 w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#0a382f] text-white flex flex-col items-center justify-center text-center shadow-lg border-2 border-white ring-2 ring-emerald-500/20">
              <span className="text-[9px] sm:text-[10px] uppercase font-semibold text-emerald-300 leading-tight">Up to</span>
              <span className="text-base sm:text-xl font-black leading-none my-0.5">30%</span>
              <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-emerald-300 leading-tight">OFF</span>
            </div>

            {/* Banner Devices Image */}
            <div className="relative w-full rounded-2xl overflow-hidden bg-white/40 shadow-xs border border-white/60">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/deals_devices.jpg"
                alt="Today's Product Deals"
                className="w-full h-auto object-cover max-h-[260px] sm:max-h-[300px] hover:scale-102 transition duration-500"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
