'use client';

import React from 'react';
import { Star, MessageSquare, ThumbsUp, AlertCircle } from 'lucide-react';
import { ReviewItem } from '@/lib/reviews';

interface ReviewsKpiCardsProps {
  reviews: ReviewItem[];
}

export const ReviewsKpiCards: React.FC<ReviewsKpiCardsProps> = ({ reviews }) => {
  const total = reviews.length;
  const avgRating = total > 0
    ? (reviews.reduce((acc, r) => acc + (r.rating || 5), 0) / total).toFixed(1)
    : '5.0';

  const fiveStarCount = reviews.filter((r) => r.rating === 5).length;
  const fiveStarPercent = total > 0 ? Math.round((fiveStarCount / total) * 100) : 100;
  const criticalCount = reviews.filter((r) => r.rating <= 3).length;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
      {/* 1. Total Reviews */}
      <div className="bg-white border border-slate-200/90 rounded-2xl sm:rounded-3xl p-4 sm:p-5 shadow-2xs">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Total Reviews
          </span>
          <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <MessageSquare className="w-4 h-4" />
          </div>
        </div>
        <p className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">{total}</p>
        <span className="text-[11px] text-slate-400 mt-0.5 block">Storefront feedback</span>
      </div>

      {/* 2. Average Score */}
      <div className="bg-white border border-slate-200/90 rounded-2xl sm:rounded-3xl p-4 sm:p-5 shadow-2xs">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Average Score
          </span>
          <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
          </div>
        </div>
        <div className="flex items-baseline gap-1.5">
          <p className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">{avgRating}</p>
          <span className="text-xs font-semibold text-slate-400">/ 5.0</span>
        </div>
        <span className="text-[11px] text-emerald-600 font-semibold mt-0.5 block">
          ★★★★★ Excellent
        </span>
      </div>

      {/* 3. 5-Star Ratio */}
      <div className="bg-white border border-slate-200/90 rounded-2xl sm:rounded-3xl p-4 sm:p-5 shadow-2xs">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            5-Star Satisfaction
          </span>
          <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <ThumbsUp className="w-4 h-4" />
          </div>
        </div>
        <p className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          {fiveStarPercent}%
        </p>
        <span className="text-[11px] text-slate-400 mt-0.5 block">
          {fiveStarCount} of {total} reviews
        </span>
      </div>

      {/* 4. Critical / Low (<4 stars) */}
      <div className="bg-white border border-slate-200/90 rounded-2xl sm:rounded-3xl p-4 sm:p-5 shadow-2xs">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Under 4 Stars
          </span>
          <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <AlertCircle className="w-4 h-4" />
          </div>
        </div>
        <p className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          {criticalCount}
        </p>
        <span className="text-[11px] text-slate-400 mt-0.5 block">
          {criticalCount === 0 ? 'No low ratings' : 'Candidate for review'}
        </span>
      </div>
    </div>
  );
};
