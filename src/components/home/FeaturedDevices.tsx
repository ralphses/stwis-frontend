'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, Heart, ShoppingBag, Check } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useDeviceModal } from '@/context/DeviceModalContext';
import { useFavorites } from '@/context/FavoritesContext';
import { Product } from '@/types';
import { api } from '@/lib/api';
import { getConditionLabel } from '@/lib/products';

interface FeaturedDevicesProps {
  apiProducts?: Product[];
  loading?: boolean;
}

export const FeaturedDevices: React.FC<FeaturedDevicesProps> = ({ apiProducts, loading: externalLoading }) => {
  const { addToCart } = useCart();
  const { isAuthenticated, openAuthModal } = useAuth();
  const { openDeviceModal } = useDeviceModal();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [addedItems, setAddedItems] = useState<Record<string, boolean>>({});
  const [cartErrors, setCartErrors] = useState<Record<string, string>>({});
  const [internalProducts, setInternalProducts] = useState<Product[]>([]);
  const [internalLoading, setInternalLoading] = useState(false);

  // If no products were passed as prop, fetch live featured products from backend
  useEffect(() => {
    if (!apiProducts || apiProducts.length === 0) {
      let isMounted = true;
      const fetchFeatured = async () => {
        setInternalLoading(true);
        try {
          const res = await api.getHome();
          if (res.success && res.data && isMounted) {
            const list = res.data.featuredProducts || res.data.bestSellingProducts || res.data.newestProducts || [];
            if (list.length > 0) {
              setInternalProducts(list);
              return;
            }
          }
          // Fallback to active shop catalog if home has no items
          const shopRes = await api.getShop({ quantity: 10 });
          if (shopRes.success && shopRes.data && isMounted) {
            setInternalProducts(shopRes.data.products || []);
          }
        } catch (err) {
          console.error('Failed to fetch featured devices:', err);
        } finally {
          if (isMounted) setInternalLoading(false);
        }
      };
      fetchFeatured();
      return () => {
        isMounted = false;
      };
    }
  }, [apiProducts]);

  const displayProducts = (apiProducts && apiProducts.length > 0) ? apiProducts : internalProducts;
  const isLoading = externalLoading !== undefined ? externalLoading : (internalLoading && displayProducts.length === 0);

  const toggleWishlist = (product: Product, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      openAuthModal('signin');
      return;
    }

    toggleFavorite(product);
  };

  const handleAddToCart = async (product: Product, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const stockQuantity = Number(product.quantity);
    const hasStock = Number.isFinite(stockQuantity) && stockQuantity > 0;
    setCartErrors((prev) => ({ ...prev, [product.reference]: '' }));
    if (!hasStock) {
      setCartErrors((prev) => ({ ...prev, [product.reference]: 'Out of stock.' }));
      return;
    }
    const success = await addToCart(product, 1);
    if (success) {
      setAddedItems((prev) => ({ ...prev, [product.reference]: true }));
      setTimeout(() => {
        setAddedItems((prev) => ({ ...prev, [product.reference]: false }));
      }, 1800);
    } else {
      setCartErrors((prev) => ({ ...prev, [product.reference]: 'Stock may have changed. Please try again.' }));
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-6">
        <div className="min-w-0 flex-1">
          <h2 className="font-serif-display text-2xl sm:text-3xl text-slate-900 tracking-tight">
            Featured Products
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5 line-clamp-1 sm:line-clamp-none">
            Hand-picked products, thoroughly inspected and selected for quality
          </p>
        </div>
        <Link
          href="/shop"
          className="shrink-0 inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#06392f] hover:text-[#03231d] bg-[#e8f5f1] hover:bg-[#d8ede5] border border-[#a7f3d0] px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full transition-all shadow-2xs whitespace-nowrap active:scale-95"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {[...Array(4)].map((_, i) => (
            <div
              key={`skel-feat-${i}`}
              className="bg-white border border-slate-200/80 rounded-2xl p-4 h-72 animate-pulse flex flex-col justify-between"
            >
              <div className="h-4 bg-slate-100 rounded w-16" />
              <div className="h-28 bg-slate-100 rounded-xl my-3" />
              <div className="space-y-2">
                <div className="h-4 bg-slate-100 rounded w-3/4" />
                <div className="h-3 bg-slate-100 rounded w-1/2" />
                <div className="h-6 bg-slate-100 rounded w-full mt-2" />
              </div>
            </div>
          ))}
        </div>
      ) : displayProducts.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center border border-slate-200/80">
          <p className="text-sm font-semibold text-slate-700">No featured products listed right now.</p>
          <Link href="/shop" className="mt-3 inline-block text-xs text-[#06392f] font-bold underline">
            Explore full shop catalog &rarr;
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {displayProducts.slice(0, 4).map((product) => {
              const isLiked = isFavorite(product.reference);
              const isAdded = addedItems[product.reference];
              const grade = getConditionLabel(product);
              const isGradeB = grade.toLowerCase().includes('b');
              const priceNum = typeof product.price === 'string' ? parseFloat(product.price) : Number(product.price);
              const specs = typeof product.specifications === 'string'
                ? product.specifications
                : (product.category?.name || 'Verified Product');
              const imgUrl = product.main_image_url || '/images/prod_iphone_14_pro.jpg';
              const stockQuantity = Number(product.quantity);
              const hasStock = Number.isFinite(stockQuantity) && stockQuantity > 0;

              return (
                <div
                  key={product.reference}
                  onClick={() => openDeviceModal(product)}
                  className="group relative bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-4 flex flex-col justify-between hover:border-emerald-300 hover:shadow-lg transition-all duration-300 cursor-pointer"
                >
                  {/* Top Row: Grade Badge & Wishlist Heart */}
                  <div className="flex items-center justify-between z-10">
                    <span
                      className={`text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-full tracking-wide uppercase ${
                        isGradeB
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {grade}
                    </span>

                    <button
                      onClick={(e) => toggleWishlist(product, e)}
                      aria-label={isLiked ? 'Remove from wishlist' : 'Save to wishlist'}
                      title={isAuthenticated ? (isLiked ? 'Remove from favorites' : 'Save to favorites') : 'Sign in to save'}
                      className="p-1 rounded-full text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
                    >
                      <Heart
                        className={`w-4 h-4 transition-all duration-200 ${
                          isLiked ? 'fill-rose-500 text-rose-500 scale-105' : 'stroke-[1.8]'
                        }`}
                      />
                    </button>
                  </div>

                  {/* Product Image */}
                  <div className="my-3 h-48 sm:h-auto sm:aspect-square flex items-center justify-center overflow-hidden bg-slate-50/50 rounded-xl p-1 sm:p-1">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imgUrl}
                      alt={product.title}
                      className="w-full h-full object-contain scale-[1.06] group-hover:scale-[1.1] transition-transform duration-300"
                      loading="lazy"
                    />
                  </div>

                  {/* Details & Cart Action */}
                  <div className="pt-1">
                    <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#06392f] transition-colors line-clamp-1">
                      {product.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5 truncate font-normal">
                      {specs}
                    </p>
                    <p className={hasStock ? 'text-[11px] font-semibold mt-1 text-emerald-700' : 'text-[11px] font-semibold mt-1 text-rose-600'}>
                      {hasStock ? stockQuantity + ' in stock' : 'Out of stock'}
                    </p>

                    {/* Price and Cart Button */}
                    <div className="mt-3 flex items-center justify-between pt-2 border-t border-slate-100">
                      <span className="text-sm lg:text-base font-extrabold text-slate-900 tracking-tight">
                        ₦{(priceNum || 0).toLocaleString('en-NG')}
                      </span>

                      <button
                        onClick={(e) => handleAddToCart(product, e)}
                        disabled={isAdded || !hasStock}
                        className={`w-9 h-9 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center transition-colors shadow-2xs ${
                          isAdded
                            ? 'bg-emerald-600 text-white'
                            : hasStock ? 'bg-[#06392f] hover:bg-[#072b24] text-white cursor-pointer' : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        }`}
                        aria-label="Add to cart"
                        title="Add to cart"
                      >
                        {isAdded ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4 stroke-[2]" />}
                      </button>
                    </div>
                    {cartErrors[product.reference] && (
                      <p className="mt-2 text-[11px] font-semibold text-rose-600">{cartErrors[product.reference]}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Mobile Bottom View All CTA */}
          <div className="mt-5 sm:hidden">
            <Link
              href="/shop"
              className="w-full py-3 px-4 rounded-xl bg-white border border-slate-200 text-[#06392f] hover:bg-slate-50 font-bold text-xs flex items-center justify-center gap-2 shadow-2xs transition-all active:scale-[0.99]"
            >
              <span>View All Products</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </>
      )}
    </section>
  );
};
