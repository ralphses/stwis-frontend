'use client';

import React, { useState } from 'react';
import { Product } from '@/types';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useDeviceModal } from '@/context/DeviceModalContext';
import { useFavorites } from '@/context/FavoritesContext';
import { getCategoryName } from '@/lib/products';
import { ShoppingBag, Check, Heart } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const { isAuthenticated, openAuthModal } = useAuth();
  const { openDeviceModal } = useDeviceModal();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [added, setAdded] = useState(false);
  const [cartError, setCartError] = useState('');

  const priceVal = typeof product.price === 'string' ? parseFloat(product.price) : product.price;
  const origPrice = Number(product.original_price || (product as any).minimum_bidding || 0);
  const stockQuantity = Number(product.quantity);
  const hasStock = Number.isFinite(stockQuantity) && stockQuantity > 0;

  const handleAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    setCartError('');
    if (!hasStock) {
      setCartError('This product is out of stock.');
      return;
    }
    const success = await addToCart(product, 1);
    if (success) {
      setAdded(true);
      setTimeout(() => setAdded(false), 1800);
    } else {
      setCartError('This item could not be added. Its stock may have changed.');
    }
  };

  const imageSrc = product.main_image_url || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80';

  return (
    <div
      onClick={() => openDeviceModal(product)}
      className="group relative bg-white border border-slate-200/80 rounded-2xl overflow-hidden hover:border-emerald-300 hover:shadow-xl transition-all duration-300 flex flex-col justify-between cursor-pointer"
    >
      {/* Product Image Area */}
      <div className="block relative bg-slate-50 aspect-square overflow-hidden">
        {/* Badges */}
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
          {product.featured && (
            <span className="bg-[#06392f] text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shadow-sm">
              Featured
            </span>
          )}
          {(product.bidding || product.is_deal) && (
            <span className="bg-[#de2b20] text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shadow-sm">
              Hot Deal
            </span>
          )}
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(product);
          }}
          className={`absolute top-3 right-3 p-2 backdrop-blur-md rounded-full shadow-sm transition-all cursor-pointer z-10 ${
            isFavorite(product.reference)
              ? 'bg-white text-rose-500 opacity-100'
              : 'bg-white/90 text-slate-400 hover:text-rose-500 hover:bg-white opacity-0 group-hover:opacity-100'
          }`}
        >
          <Heart className={`w-4 h-4 ${isFavorite(product.reference) ? 'fill-rose-500' : ''}`} />
        </button>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageSrc}
          alt={product.title}
          className="w-full h-full p-2 object-contain group-hover:scale-105 transition duration-500"
          loading="lazy"
        />
      </div>

      {/* Product Details Area */}
      <div className="p-4 flex flex-col flex-1 justify-between">
        <div>
          {/* Category */}
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-semibold text-emerald-800 truncate">
              {getCategoryName(product)}
            </span>
          </div>

          {/* Title */}
          <h3 className="text-sm font-semibold text-slate-900 group-hover:text-[#06392f] transition line-clamp-2 leading-snug">
            {product.title}
          </h3>
          <p className={hasStock ? 'mt-2 text-xs font-semibold text-emerald-700' : 'mt-2 text-xs font-semibold text-rose-600'}>
            {hasStock ? stockQuantity + ' in stock' : 'Out of stock'}
          </p>
        </div>

        {/* Price & Action */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 block font-medium">Price</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-extrabold text-slate-900">
                ₦{priceVal ? priceVal.toLocaleString('en-NG', { minimumFractionDigits: 2 }) : '0.00'}
              </span>
              {Boolean(origPrice && origPrice > Number(priceVal)) && (
                <span className="text-xs text-slate-400 line-through">
                  ₦{origPrice.toLocaleString('en-NG')}
                </span>
              )}
            </div>
          </div>

          <button
            onClick={handleAdd}
            disabled={added || !hasStock}
            className={`p-2.5 rounded-xl text-sm font-medium transition flex items-center justify-center shadow-xs cursor-pointer ${
              added
                ? 'bg-emerald-600 text-white'
                : hasStock ? 'bg-[#06392f] hover:bg-[#03231d] text-white' : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
            title={hasStock ? 'Add to Cart' : 'Out of stock'}
          >
            {added ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
          </button>
        </div>
        {cartError && <p className="mt-2 text-[11px] font-semibold text-rose-600">{cartError}</p>}
      </div>
    </div>
  );
};
