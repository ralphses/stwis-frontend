'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Smartphone, Laptop, Monitor, Headphones } from 'lucide-react';

interface CategoryItem {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  image: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface CategoryCardsProps {
  categories?: any[];
}

const STATIC_CATEGORIES: CategoryItem[] = [
  {
    id: 'phones',
    title: 'Phones',
    subtitle: 'iPhone, Samsung and more',
    href: '/shop?category=Phones',
    image: '/images/cat_phones.jpg',
    icon: Smartphone,
  },
  {
    id: 'laptops',
    title: 'Laptops',
    subtitle: 'MacBook, Dell, HP, Lenovo',
    href: '/shop?category=Laptops',
    image: '/images/cat_laptops.jpg',
    icon: Laptop,
  },
  {
    id: 'desktops',
    title: 'Desktops',
    subtitle: 'Work & Gaming Desktops',
    href: '/shop?category=Desktops',
    image: '/images/cat_desktops.jpg',
    icon: Monitor,
  },
  {
    id: 'accessories',
    title: 'Accessories',
    subtitle: 'Chargers, Headsets, Keyboards & more',
    href: '/shop?category=Accessories',
    image: '/images/cat_accessories.jpg',
    icon: Headphones,
  },
];

export const CategoryCards: React.FC<CategoryCardsProps> = ({ categories: backendCategories }) => {
  // Always use the 4 core category cards with static studio images
  const displayList: CategoryItem[] = STATIC_CATEGORIES.map((cat) => {
    // If backend has a matching category by name, link to its exact reference
    if (backendCategories && Array.isArray(backendCategories)) {
      const match = backendCategories.find((b: any) => {
        const bName = typeof b === 'object' && b !== null ? b.name : String(b);
        return bName.toLowerCase() === cat.title.toLowerCase();
      });
      if (match) {
        return {
          ...cat,
          href: `/shop?category=${encodeURIComponent(match.reference || match.name || cat.title)}`,
        };
      }
    }
    return cat;
  });

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Desktop / Tablet 4 Category Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {displayList.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            className="group relative bg-white hover:bg-emerald-50/20 border border-slate-200/80 hover:border-emerald-400 rounded-2xl p-5 flex flex-col justify-between transition-all duration-300 shadow-2xs hover:shadow-md overflow-hidden min-h-[190px]"
          >
            {/* Top Text Content */}
            <div className="z-10 relative pr-20">
              <h3 className="text-base font-bold text-slate-900 group-hover:text-[#0a382f] transition-colors">
                {item.title}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                {item.subtitle}
              </p>
            </div>

            {/* Circular Arrow Button */}
            <div className="z-10 mt-6">
              <div className="w-8 h-8 rounded-full bg-[#0a382f] group-hover:bg-[#062922] text-white flex items-center justify-center transition-transform group-hover:translate-x-1 shadow-xs">
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Product Static Image Showcase Right Aligned */}
            <div className="absolute right-3 bottom-3 w-28 h-28 sm:w-32 sm:h-32 rounded-xl overflow-hidden border border-slate-200/60 shadow-2xs pointer-events-none bg-slate-50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.image}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};
