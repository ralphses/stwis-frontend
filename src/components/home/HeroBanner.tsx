'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Truck, ShieldCheck, CreditCard } from 'lucide-react';

export const HeroBanner: React.FC = () => {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-2">
      {/* Hero Banner Card with bg-img.svg */}
      <div className="relative overflow-hidden rounded-3xl border border-emerald-100/70 shadow-2xs bg-[#ecf7f2]">
        {/* Background image container using /bg-img.svg */}
        <div
          className="absolute inset-0 bg-no-repeat bg-cover bg-[position:82%_center] sm:bg-[position:76%_center] md:bg-[position:70%_center] lg:bg-center"
          style={{ backgroundImage: `url('/bg-img.svg')` }}
          aria-hidden="true"
        />

        {/* Soft mobile gradient mask to preserve text contrast over background devices on small screens */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#ecf7f2]/95 via-[#ecf7f2]/85 to-transparent md:from-transparent md:via-transparent md:to-transparent pointer-events-none" />

        {/* Floating "Premium Gadgets" Badge at Top Right */}
        <div className="absolute top-4 right-4 sm:top-8 sm:right-10 lg:top-10 lg:right-16 z-20 pointer-events-none select-none">
          <div className="relative w-20 h-20 sm:w-32 sm:h-32 flex items-center justify-center">
            {/* Delicate Teal Arc / Circle line */}
            <svg
              className="absolute inset-0 w-full h-full text-emerald-500/50"
              viewBox="0 0 120 120"
              fill="none"
            >
              <circle
                cx="60"
                cy="60"
                r="53"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeDasharray="280"
                strokeDashoffset="35"
                opacity="0.8"
              />
            </svg>
            <div className="text-center relative z-10 -mt-0.5 sm:-mt-1">
              <span className="block font-script italic text-emerald-700 text-lg sm:text-[27px] leading-tight -rotate-6 transform drop-shadow-2xs">
                Premium
              </span>
              <span className="block font-bold text-[#06392f] text-[10px] sm:text-[13px] tracking-tight -mt-0.5">
                Gadgets
              </span>
            </div>
          </div>
        </div>

        {/* Main Content Area (Text & CTA Buttons) */}
        <div className="relative z-10 min-h-[460px] sm:min-h-[500px] lg:min-h-[530px] flex items-start sm:items-center px-6 sm:px-10 lg:px-16 pt-28 pb-12 sm:py-14">
          <div className="max-w-xl lg:max-w-lg space-y-6">
            {/* Pill Tag */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#d3ece1]/90 border border-[#b6e2d2] text-[#06392f] text-[11px] sm:text-xs font-bold tracking-wider uppercase shadow-2xs backdrop-blur-xs">
              <span>NEW &amp; USED</span>
              <span className="text-emerald-500/70 font-normal">|</span>
              <span>TESTED</span>
              <span className="text-emerald-500/70 font-normal">|</span>
              <span>GREAT VALUE</span>
            </div>

            {/* Headline with DM Serif Display font */}
            <h1 className="font-serif-display text-4xl sm:text-5xl lg:text-[58px] xl:text-[62px] text-[#06392f] leading-[1.08] tracking-tight font-normal">
              Quality products.<br />
              <span className="text-[#06392f]">Better prices.</span>
            </h1>

            {/* Subtitle */}
            <p className="text-[#2b4c43] text-sm sm:text-base leading-relaxed max-w-md font-normal">
              Explore quality new and used phones, laptops, desktops and accessories — tested and ready for you in Nigeria.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 bg-[#06392f] hover:bg-[#03231d] text-white text-sm font-semibold px-7 py-3.5 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 group"
              >
                <span>Shop Products</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>

              <a
                href="/shop?category=Deals"
                className="inline-flex items-center justify-center bg-[#d6efe5] hover:bg-[#cbe8dc] text-[#06392f] text-sm font-semibold px-7 py-3.5 rounded-xl transition-all duration-200 shadow-2xs"
              >
                View Deals
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Value Proposition Bar Directly Below the Hero Card (As in Mockup) */}
      <div className="mt-4 sm:mt-5 bg-white border border-slate-100/90 rounded-2xl p-4 sm:p-6 shadow-2xs">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
          {/* Feature 1 */}
          <div className="flex items-center gap-3.5 pt-2 sm:pt-0">
            <div className="text-[#06392f] shrink-0">
              <ShieldCheck className="w-8 h-8 stroke-[1.75]" />
            </div>
            <div>
              <div className="font-bold text-slate-900 text-sm sm:text-base leading-tight">100%</div>
              <div className="text-slate-500 text-xs sm:text-[13px] mt-0.5">Tested Products</div>
            </div>
          </div>

          {/* Feature 2 */}
          <div className="flex items-center gap-3.5 pt-3 sm:pt-0 sm:pl-6">
            <div className="text-[#06392f] shrink-0">
              <Truck className="w-8 h-8 stroke-[1.75]" />
            </div>
            <div>
              <div className="font-bold text-slate-900 text-sm sm:text-base leading-tight">Nationwide</div>
              <div className="text-slate-500 text-xs sm:text-[13px] mt-0.5">Delivery</div>
            </div>
          </div>

          {/* Feature 3 */}
          <div className="flex items-center gap-3.5 pt-3 sm:pt-0 sm:pl-6">
            <div className="text-[#06392f] shrink-0">
              <ShieldCheck className="w-8 h-8 stroke-[1.75]" />
            </div>
            <div>
              <div className="font-bold text-slate-900 text-sm sm:text-base leading-tight">Warranty</div>
              <div className="text-slate-500 text-xs sm:text-[13px] mt-0.5">on Selected Products</div>
            </div>
          </div>

          {/* Feature 4 */}
          <div className="flex items-center gap-3.5 pt-3 sm:pt-0 sm:pl-6">
            <div className="text-[#06392f] shrink-0">
              <CreditCard className="w-8 h-8 stroke-[1.75]" />
            </div>
            <div>
              <div className="font-bold text-slate-900 text-sm sm:text-base leading-tight">Secure</div>
              <div className="text-slate-500 text-xs sm:text-[13px] mt-0.5">Payment</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
