'use client';

import React, { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { fetchLiveReviews, getStoredReviews, ReviewItem } from '@/lib/reviews';

const FALLBACK_DEVICE_IMAGES = [
  '/images/review_phone.jpg',
  '/images/review_macbook.jpg',
  '/images/review_phone2.jpg',
];

const STATIC_TESTIMONIALS: ReviewItem[] = [
  {
    id: 'static-review-1',
    reference: 'static-review-1',
    rating: 5,
    comment:
      'Ordered an iPhone 14 Pro and it arrived in Lagos the next day in spotless condition. Battery health was 94% just as described.',
    name: 'Chinedu Okafor',
    product_name: 'iPhone 14 Pro',
    product_image: '/images/review_phone.jpg',
    created_at: '2026-10-15T10:00:00Z',
    verified_purchase: true,
  },
  {
    id: 'static-review-2',
    reference: 'static-review-2',
    rating: 5,
    comment:
      'Got my MacBook Pro for work from Stwis and the performance has been solid. Clean device, fair pricing, and responsive support.',
    name: 'Amina Bello',
    product_name: 'MacBook Pro',
    product_image: '/images/review_macbook.jpg',
    created_at: '2026-11-02T14:30:00Z',
    verified_purchase: true,
  },
];

export const CustomerReviews: React.FC = () => {
  const [items, setItems] = useState<ReviewItem[]>([]);

  useEffect(() => {
    // 1. Initial cached render
    const cached = getStoredReviews();
    if (cached.length > 0) setItems(cached);

    // 2. Fetch live data from backend
    fetchLiveReviews().then((live) => {
      if (live && live.length > 0) setItems(live);
    });

    const updateList = () => {
      fetchLiveReviews().then((live) => {
        if (live && live.length > 0) setItems(live);
        else setItems(getStoredReviews());
      });
    };

    window.addEventListener('stwis_reviews_updated', updateList);
    return () => window.removeEventListener('stwis_reviews_updated', updateList);
  }, []);

  const displayList = [...items, ...STATIC_TESTIMONIALS];
  const marqueeDuration = `${Math.max(45, displayList.length * 12)}s`;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Section Header */}
      <div className="flex items-center justify-center mb-8">
        <h2 className="font-serif-display text-2xl sm:text-3xl text-slate-900 tracking-tight text-center">
          What Our Customers Say
        </h2>
      </div>

      {/* Reviews Marquee */}
      <div className="relative overflow-hidden w-full no-scrollbar pb-4 pt-2 -mx-4 sm:mx-0 px-4 sm:px-0">
        <div
          className="flex gap-4 sm:gap-6 animate-marquee"
          style={{ animationDuration: marqueeDuration }}
        >
          {[...displayList, ...displayList, ...displayList, ...displayList].map((review, i) => (
            <div
              key={`${review.id || review.reference}-${i}`}
              className="bg-white border border-slate-200/80 rounded-2xl p-5 flex flex-col justify-between hover:shadow-md transition-shadow duration-300 w-[280px] sm:w-[320px] shrink-0"
            >
              {/* Stars & Quote */}
              <div>
                {/* 5 Stars */}
                <div className="flex items-center gap-1 text-amber-500 mb-3">
                  {[...Array(5)].map((_, starIdx) => (
                    <Star
                      key={starIdx}
                      className={`w-4 h-4 ${
                        starIdx < review.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                      }`}
                    />
                  ))}
                </div>

                {/* Quote text */}
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-normal line-clamp-3">
                  &ldquo;{review.comment}&rdquo;
                </p>
              </div>

              {/* Bottom Row: User Avatar & Info on Left, Unboxed Device Photo on Right */}
              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                {/* User Avatar + Name + Location */}
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center text-xs font-bold border border-emerald-100 shrink-0">
                    {review.name.split(' ').map((n) => n[0]).join('').substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900 leading-tight">
                      {review.name}
                    </h4>
                    <span className="text-[11px] text-slate-500 block truncate max-w-[130px]">
                      {review.product_name}
                    </span>
                  </div>
                </div>

                {/* Device Photo Thumbnail */}
                <div className="w-12 h-12 rounded-xl overflow-hidden border border-slate-200 bg-slate-50 shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={review.product_image || FALLBACK_DEVICE_IMAGES[i % FALLBACK_DEVICE_IMAGES.length]}
                    alt="Delivered device"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {/* Gradient Fades for Marquee */}
        <div className="absolute inset-y-0 left-0 w-12 sm:w-24 bg-gradient-to-r from-[#fcfdfd] to-transparent pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-12 sm:w-24 bg-gradient-to-l from-[#fcfdfd] to-transparent pointer-events-none" />
      </div>
    </section>
  );
};
