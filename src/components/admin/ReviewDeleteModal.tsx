'use client';

import React from 'react';
import { Trash2, AlertTriangle, X, Star } from 'lucide-react';
import { ReviewItem } from '@/lib/reviews';

interface ReviewDeleteModalProps {
  isOpen: boolean;
  review: ReviewItem | null;
  onClose: () => void;
  onConfirm: (review: ReviewItem) => void;
}

export const ReviewDeleteModal: React.FC<ReviewDeleteModalProps> = ({
  isOpen,
  review,
  onClose,
  onConfirm,
}) => {
  if (!isOpen || !review) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl p-6 sm:p-7 max-w-md w-full shadow-2xl border border-slate-100 space-y-4 animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100 shrink-0">
            <Trash2 className="w-6 h-6" />
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 transition cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div>
          <h3 className="text-lg font-bold text-slate-900 tracking-tight">Delete Customer Review</h3>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Are you sure you want to delete this review? It will be removed immediately from the public product page and customer storefront.
          </p>
        </div>

        {/* Review snippet card */}
        <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-xs text-slate-900">{review.name}</span>
            <div className="flex items-center gap-0.5 text-amber-500">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-3 h-3 ${
                    i < review.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                  }`}
                />
              ))}
            </div>
          </div>
          <p className="text-xs text-slate-600 line-clamp-2 italic">
            &ldquo;{review.comment}&rdquo;
          </p>
          <div className="text-[10px] text-slate-400 flex items-center gap-1 font-medium">
            <span>Product:</span>
            <span className="text-slate-700 font-bold truncate max-w-[200px]">
              {review.product_name}
            </span>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/80 text-[11px] text-amber-800 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>This action cannot be undone. You have administrative authority to moderate storefront feedback.</span>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 px-4 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
          >
            Keep Review
          </button>
          <button
            type="button"
            onClick={() => onConfirm(review)}
            className="flex-1 py-2.5 px-4 rounded-xl text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 transition shadow-xs cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Yes, Delete</span>
          </button>
        </div>
      </div>
    </div>
  );
};
