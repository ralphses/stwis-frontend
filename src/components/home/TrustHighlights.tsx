'use client';

import React from 'react';
import { BadgeCheck, Truck, ShieldCheck, CreditCard } from 'lucide-react';

export const TrustHighlights: React.FC = () => {
  const highlights = [
    {
      icon: BadgeCheck,
      title: 'Tested Products',
      subtitle: 'Quality you can trust',
    },
    {
      icon: Truck,
      title: 'Nationwide Delivery',
      subtitle: 'Fast & reliable',
    },
    {
      icon: ShieldCheck,
      title: 'Warranty Available',
      subtitle: 'Peace of mind',
    },
    {
      icon: CreditCard,
      title: 'Secure Payment',
      subtitle: 'Multiple payment options',
    },
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-6 shadow-2xs">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
          {highlights.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className={`flex items-center gap-3.5 ${
                  index !== 0 ? 'pt-3 sm:pt-0 sm:pl-6' : ''
                }`}
              >
                <div className="w-11 h-11 rounded-2xl bg-[#eef7f4] text-[#0a382f] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 stroke-[1.8]" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 leading-tight">
                    {item.title}
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {item.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
