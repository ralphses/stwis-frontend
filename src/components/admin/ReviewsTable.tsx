'use client';

import React from 'react';
import { Star, Trash2, MessageSquare, ShieldCheck, Tag } from 'lucide-react';
import { ReviewItem } from '@/lib/reviews';

interface ReviewsTableProps {
  reviews: ReviewItem[];
  onDeleteReview: (review: ReviewItem) => void;
}

export const ReviewsTable: React.FC<ReviewsTableProps> = ({
  reviews,
  onDeleteReview,
}) => {
  if (reviews.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400 bg-white rounded-3xl border border-slate-200/90 shadow-2xs">
        <MessageSquare className="w-12 h-12 mb-3 opacity-30" />
        <p className="text-sm font-bold text-slate-700">No customer reviews found</p>
        <p className="text-xs text-slate-400 mt-1">Try adjusting your search criteria or rating filter</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
      {/* Desktop Table View */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wide">
              <th className="text-left py-3.5 px-4">Reviewer</th>
              <th className="text-left py-3.5 px-4">Product</th>
              <th className="text-left py-3.5 px-4">Rating</th>
              <th className="text-left py-3.5 px-4">Customer Review</th>
              <th className="text-left py-3.5 px-4">Date</th>
              <th className="text-right py-3.5 px-4">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {reviews.map((rev) => {
              const initials = rev.name
                ? rev.name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
                : 'U';

              return (
                <tr key={rev.id || rev.reference} className="hover:bg-slate-50/80 transition group">
                  {/* Reviewer info */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-emerald-100 text-[#06392f] border border-emerald-200 flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 text-xs truncate max-w-[150px]">{rev.name}</p>
                        <p className="text-[10px] text-slate-400 truncate max-w-[150px]">{rev.email || 'Verified Buyer'}</p>
                      </div>
                    </div>
                  </td>

                  {/* Product info */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2.5 max-w-[200px]">
                      {rev.product_image ? (
                        <div className="w-9 h-9 rounded-lg border border-slate-200 overflow-hidden bg-slate-50 shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={rev.product_image} alt="" className="w-full h-full object-cover" />
                        </div>
                      ) : (
                        <div className="w-9 h-9 rounded-lg border border-slate-200 bg-slate-100 flex items-center justify-center text-slate-400 shrink-0">
                          <Tag className="w-4 h-4" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-800 truncate" title={rev.product_name}>
                          {rev.product_name}
                        </p>
                        <span className="text-[10px] text-slate-400 block">{rev.category || 'Device'}</span>
                      </div>
                    </div>
                  </td>

                  {/* Star Rating */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-1.5">
                      <div className="flex items-center text-amber-500">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-xs font-bold text-slate-700">{rev.rating}.0</span>
                    </div>
                  </td>

                  {/* Review Text */}
                  <td className="py-3.5 px-4 max-w-sm">
                    <div>
                      {rev.title && (
                        <p className="text-xs font-bold text-slate-800 line-clamp-1 mb-0.5">{rev.title}</p>
                      )}
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        &ldquo;{rev.comment}&rdquo;
                      </p>
                    </div>
                  </td>

                  {/* Date */}
                  <td className="py-3.5 px-4 whitespace-nowrap text-xs text-slate-500">
                    {new Date(rev.created_at).toLocaleDateString('en-GB', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </td>

                  {/* Delete Action */}
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => onDeleteReview(rev)}
                      title="Delete review from storefront"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200/80 transition cursor-pointer shadow-2xs"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                      <span>Delete</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List View */}
      <div className="md:hidden divide-y divide-slate-100 p-3 space-y-3">
        {reviews.map((rev) => (
          <div key={rev.id || rev.reference} className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-[#06392f] border border-emerald-200 flex items-center justify-center font-bold text-xs shrink-0">
                  {rev.name?.charAt(0) || 'U'}
                </div>
                <div className="min-w-0">
                  <h4 className="font-bold text-xs text-slate-900 truncate">{rev.name}</h4>
                  <p className="text-[10px] text-slate-500">{rev.email || 'Verified Buyer'}</p>
                </div>
              </div>

              <div className="flex items-center gap-0.5 text-amber-500 shrink-0">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3 h-3 ${
                      i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Product tag */}
            <div className="bg-white rounded-xl p-2 border border-slate-200/60 flex items-center gap-2 text-xs">
              {rev.product_image && (
                <div className="w-7 h-7 rounded-md overflow-hidden bg-slate-50 shrink-0 border border-slate-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={rev.product_image} alt="" className="w-full h-full object-cover" />
                </div>
              )}
              <span className="font-medium text-slate-700 truncate">{rev.product_name}</span>
            </div>

            {/* Comment */}
            <div>
              {rev.title && <p className="text-xs font-bold text-slate-900 mb-0.5">{rev.title}</p>}
              <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">&ldquo;{rev.comment}&rdquo;</p>
            </div>

            <div className="flex items-center justify-between pt-1 border-t border-slate-200/50">
              <span className="text-[10px] text-slate-400">
                {new Date(rev.created_at).toLocaleDateString('en-GB', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </span>

              <button
                onClick={() => onDeleteReview(rev)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-700 bg-rose-100/70 hover:bg-rose-200/80 border border-rose-200 transition cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
