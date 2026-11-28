'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Heart, ArrowRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useFavorites } from '@/context/FavoritesContext';
import { useRouter } from 'next/navigation';
import { ProductCard } from '@/components/product/ProductCard';

export default function FavoritesPage() {
  const { isAuthenticated } = useAuth();
  const { favorites } = useFavorites();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="p-16 text-center text-sm text-slate-500">Loading your favorites...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 min-h-[60vh]">
      {/* Header */}
      <div className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Your Favorites</h1>
          <p className="text-xs text-slate-500 mt-1">Saved items you want to keep an eye on. ({favorites.length})</p>
        </div>
      </div>

      {favorites.length === 0 ? (
        <div className="bg-white p-8 sm:p-16 rounded-3xl border border-slate-200/80 shadow-xs text-center flex flex-col items-center justify-center">
          <div className="w-24 h-24 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mb-6">
            <Heart className="w-12 h-12" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Your Wishlist is Empty</h2>
          <p className="text-slate-500 text-sm max-w-sm mt-3 mb-8">
            You haven't saved any products yet. Browse our store and click the heart icon on any product to save it here for later.
          </p>
          <Link
            href="/shop"
            className="bg-[#06392f] hover:bg-[#03241e] text-white font-semibold py-3 px-8 rounded-xl text-sm transition shadow-sm inline-flex items-center gap-2"
          >
            Start Shopping <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
          {favorites.map((product) => (
            <ProductCard key={product.reference || product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
