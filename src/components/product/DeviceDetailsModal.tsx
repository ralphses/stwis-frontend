'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useDeviceModal } from '@/context/DeviceModalContext';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useFavorites } from '@/context/FavoritesContext';
import {
  X,
  Heart,
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Truck,
  Star,
  CheckCircle2,
  Check,
  AlertCircle,
  Package,
  Battery,
  Cpu,
  HardDrive,
  ArrowRight,
} from 'lucide-react';
import { Product } from '@/types';
import { getSpecificationEntries } from '@/lib/products';

// Fallback images pool for rich multi-angle slides
const FALLBACK_SLIDES = [
  '/images/prod_iphone_14_pro.jpg',
  '/images/review_phone.jpg',
  '/images/review_phone2.jpg',
  '/images/cat_phones.jpg',
];

export const DeviceDetailsModal: React.FC = () => {
  const { selectedDevice, isOpen, closeDeviceModal } = useDeviceModal();
  const { isAuthenticated, openAuthModal } = useAuth();
  const { addToCart, cartCount } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();

  const [currentSlide, setCurrentSlide] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  // Reset slide index and state whenever a new device is opened
  useEffect(() => {
    if (selectedDevice) {
      setCurrentSlide(0);
      setQuantity(1);
      setIsAdded(false);
      setAuthNotice(null);
    }
  }, [selectedDevice]);

  if (!isOpen || !selectedDevice) return null;

  // Prepare multi-slide images: make sure we always have 3-4 slides
  const primaryImg = selectedDevice.image || selectedDevice.images?.[0] || '/images/prod_iphone_14_pro.jpg';
  const customImages = selectedDevice.images && selectedDevice.images.length > 1 ? selectedDevice.images : [];
  
  // Construct dynamic angle views
  const slides = customImages.length > 1
    ? customImages
    : [
        primaryImg,
        selectedDevice.title.toLowerCase().includes('macbook')
          ? '/images/review_macbook.jpg'
          : selectedDevice.title.toLowerCase().includes('dell')
          ? '/images/cat_laptops.jpg'
          : selectedDevice.title.toLowerCase().includes('hp')
          ? '/images/cat_desktops.jpg'
          : '/images/review_phone.jpg',
        '/images/deals_devices.jpg',
        selectedDevice.title.toLowerCase().includes('phone')
          ? '/images/review_phone2.jpg'
          : '/images/cat_laptops.jpg',
      ];

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleAddToCart = async () => {
    const stockQuantity = Number(selectedDevice?.quantity);
    if (!Number.isFinite(stockQuantity) || stockQuantity <= 0) {
      setAuthNotice('This product is out of stock and cannot be added to your cart.');
      return;
    }
    if (quantity > stockQuantity) {
      setAuthNotice(`Only ${stockQuantity} unit${stockQuantity === 1 ? '' : 's'} available for this product.`);
      return;
    }
    const productData: Product = {
      id: typeof selectedDevice.id === 'number' ? selectedDevice.id : 1,
      reference: selectedDevice.reference,
      title: selectedDevice.title,
      price: selectedDevice.price,
      quantity: selectedDevice.quantity,
      main_image_url: primaryImg,
      specifications: selectedDevice.specs,
    };

    const success = await addToCart(productData, quantity);
    if (success) {
      setIsAdded(true);
      setTimeout(() => setIsAdded(false), 2000);
    } else {
      setAuthNotice('This item could not be added. Its stock may have changed.');
    }
  };

  const handleToggleFavourite = () => {
    // If not logged in, ask user to log in first!
    if (!isAuthenticated) {
      setAuthNotice('Please sign in to save this product to your favourites.');
      setTimeout(() => {
        openAuthModal('signin');
      }, 600);
      return;
    }

    const productData: Product = {
      id: typeof selectedDevice.id === 'number' ? selectedDevice.id : 1,
      reference: selectedDevice.reference,
      title: selectedDevice.title,
      price: selectedDevice.price,
      main_image_url: primaryImg,
      specifications: selectedDevice.specs,
    };

    toggleFavorite(productData);
  };

  const isLiked = selectedDevice ? isFavorite(selectedDevice.reference) : false;

  const grade = selectedDevice.grade || 'Grade A';
  const isGradeB = grade.includes('B');
  const specificationEntries = getSpecificationEntries(selectedDevice.specifications);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      {/* Modal Card */}
      <div
        className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={closeDeviceModal}
          className="absolute top-4 right-4 z-30 p-2 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-full transition cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Scrollable Content Body */}
        <div className="overflow-y-auto no-scrollbar p-5 sm:p-8">
          {/* Auth Notice Toast / Banner */}
          {authNotice && (
            <div className="mb-4 p-3 bg-amber-50 border border-amber-200 text-amber-800 text-xs sm:text-sm rounded-xl flex items-center justify-between gap-2 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{authNotice}</span>
              </div>
              <button
                onClick={() => openAuthModal('signin')}
                className="font-bold text-[#06392f] underline hover:text-[#04251e] shrink-0"
              >
                Sign in now
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
            {/* Left Column: Multi-Slide Image Carousel */}
            <div className="lg:col-span-6 flex flex-col items-center">
              {/* Main Image Slider Viewport */}
                <div className="relative w-full aspect-square bg-[#f8faf9] rounded-2xl overflow-hidden border border-slate-100 flex items-center justify-center p-2 sm:p-3 group">
                {/* Condition Badge on Top Left */}
                <div className="absolute top-3 left-3 z-10">
                  <span
                    className={`text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-2xs ${
                      isGradeB ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-[#06392f]'
                    }`}
                  >
                    {grade}
                  </span>
                </div>

                {/* Favourite Button on Top Right */}
                <button
                  onClick={handleToggleFavourite}
                  className="absolute top-3 right-3 z-10 p-2 bg-white/90 backdrop-blur-xs hover:bg-white rounded-full text-slate-400 hover:text-rose-500 shadow-2xs transition cursor-pointer"
                  aria-label="Save to favourites"
                  title={isAuthenticated ? 'Save to favourites' : 'Sign in to save'}
                >
                  <Heart
                    className={`w-5 h-5 ${isLiked ? 'fill-rose-500 text-rose-500' : 'stroke-[1.8]'}`}
                  />
                </button>

                {/* Current Slide Image */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={slides[currentSlide]}
                  alt={`${selectedDevice.title} - angle ${currentSlide + 1}`}
                  className="max-w-[94%] max-h-[94%] w-auto h-auto object-contain transition-all duration-300"
                />

                {/* Left/Right Slide Arrows */}
                {slides.length > 1 && (
                  <>
                    <button
                      onClick={prevSlide}
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 p-1.5 bg-white/90 hover:bg-white text-slate-700 rounded-full shadow-md transition opacity-80 hover:opacity-100 cursor-pointer"
                      aria-label="Previous image"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      onClick={nextSlide}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 bg-white/90 hover:bg-white text-slate-700 rounded-full shadow-md transition opacity-80 hover:opacity-100 cursor-pointer"
                      aria-label="Next image"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}

                {/* Slide Counter Indicator */}
                <div className="absolute bottom-3 right-3 bg-slate-900/70 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full">
                  {currentSlide + 1} / {slides.length}
                </div>
              </div>

              {/* Clickable Thumbnails Row */}
              {slides.length > 1 && (
                <div className="flex items-center gap-2.5 mt-3.5 overflow-x-auto no-scrollbar w-full py-1">
                  {slides.map((thumb, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentSlide(idx)}
                      className={`relative w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 bg-slate-50 transition cursor-pointer p-1 flex items-center justify-center ${
                        currentSlide === idx
                          ? 'border-[#06392f] shadow-xs scale-105'
                          : 'border-slate-200/80 hover:border-slate-300 opacity-70 hover:opacity-100'
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={thumb}
                        alt={`Thumbnail ${idx + 1}`}
                        className="max-h-full max-w-full object-contain"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right Column: Full Device Details & Actions */}
            <div className="lg:col-span-6 space-y-5">
              {/* Category & Verified Badge */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
                  {selectedDevice.category || 'Quality Products'}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-md">
                  <CheckCircle2 className="w-3.5 h-3.5" /> 100% Tested &amp; Certified
                </span>
              </div>

              {/* Title & Star Rating */}
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight leading-snug">
                  {selectedDevice.title}
                </h2>
                <div className="flex items-center gap-2 mt-1.5 text-xs text-slate-600">
                  <div className="flex items-center text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <span className="font-bold text-slate-800">{selectedDevice.rating || 4.9}</span>
                  <span className="text-slate-400">•</span>
                  <span className="text-slate-500">Verified Buyer Reviews</span>
                </div>
              </div>

              {/* Price Banner */}
              <div className="bg-[#f0f9f5] border border-emerald-100 rounded-2xl p-3.5 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold text-emerald-800 uppercase tracking-wider block">
                    Special Stwis Price
                  </span>
                  <span className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                    ₦{selectedDevice.price.toLocaleString('en-NG')}
                  </span>
                </div>
                <div className="text-right">
                  <span className="inline-block bg-white text-[#06392f] text-xs font-bold px-2.5 py-1 rounded-full border border-emerald-200 shadow-2xs">
                    Great Value
                  </span>
                </div>
              </div>

              {/* Key Specifications Grid */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Product Specifications
                </h3>
                {specificationEntries.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {specificationEntries.map(({ label, value }) => {
                      const normalizedLabel = label.toLowerCase();
                      const Icon = normalizedLabel.includes('battery')
                        ? Battery
                        : normalizedLabel.includes('warranty')
                        ? ShieldCheck
                        : normalizedLabel.includes('network')
                        ? Cpu
                        : HardDrive;
                      return (
                        <div key={`${label}-${value}`} className="flex items-start gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                          <Icon className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                          <div className="min-w-0">
                            <span className="text-[10px] text-slate-400 block font-medium capitalize">{label.replace(/_/g, ' ')}</span>
                            <span className="font-semibold text-slate-800 block break-words">{value}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 bg-slate-50 border border-slate-100 rounded-xl p-3">No specifications available for this product.</p>
                )}
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  About this Product
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed font-normal">
                  {selectedDevice.description}
                </p>
              </div>

              {/* What's In The Box */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs flex items-start gap-2.5 text-slate-700">
                <Package className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-900 block">What&apos;s Included:</span>
                  <span>{selectedDevice.included_items || 'Included items not specified.'}</span>
                </div>
              </div>

              {/* Quantity Selector & Action Buttons */}
              <div className="pt-2 border-t border-slate-100 space-y-3">
                {(() => {
                  const stockQuantity = Number(selectedDevice.quantity);
                  const hasStock = Number.isFinite(stockQuantity) && stockQuantity > 0;
                  return (
                    <p className={hasStock ? 'text-xs font-bold text-emerald-700' : 'text-xs font-bold text-rose-600'}>
                      {hasStock ? `${stockQuantity} item${stockQuantity === 1 ? '' : 's'} in stock` : 'Out of stock'}
                    </p>
                  );
                })()}
                <div className="flex items-center gap-3">
                  {/* Quantity Counter */}
                  <div className="flex items-center border border-slate-200 rounded-xl bg-white px-2 py-1 shadow-2xs">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      className="w-7 h-7 flex items-center justify-center text-slate-600 hover:text-slate-900 font-bold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      -
                    </button>
                    <span className="w-8 text-center text-xs font-bold text-slate-900">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(Number(selectedDevice.quantity) || 1, q + 1))}
                      disabled={!Number.isFinite(Number(selectedDevice.quantity)) || Number(selectedDevice.quantity) <= 0 || quantity >= Number(selectedDevice.quantity)}
                      className="w-7 h-7 flex items-center justify-center text-slate-600 hover:text-slate-900 font-bold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      +
                    </button>
                  </div>

                  {/* Add to Cart Button */}
                  <button
                    onClick={handleAddToCart}
                    disabled={isAdded || !Number.isFinite(Number(selectedDevice.quantity)) || Number(selectedDevice.quantity) <= 0}
                    className={`flex-1 font-semibold py-3 px-5 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 transition shadow-sm cursor-pointer disabled:cursor-not-allowed ${
                      isAdded
                        ? 'bg-emerald-600 text-white'
                        : Number(selectedDevice.quantity) > 0 ? 'bg-[#06392f] hover:bg-[#03231d] text-white shadow-[#06392f]/20' : 'bg-slate-200 text-slate-400'
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Added to Cart!</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4" />
                        <span>Add to Cart • ₦{(selectedDevice.price * quantity).toLocaleString('en-NG')}</span>
                      </>
                    )}
                  </button>

                  {/* Favourite Heart Button */}
                  <button
                    onClick={handleToggleFavourite}
                    className={`p-3 rounded-xl border transition shadow-2xs cursor-pointer ${
                      isLiked
                        ? 'border-rose-300 bg-rose-50 text-rose-600'
                        : 'border-slate-200 hover:border-slate-300 text-slate-600 bg-white'
                    }`}
                    title={isAuthenticated ? 'Save to Wishlist' : 'Sign in to save'}
                    aria-label="Wishlist"
                  >
                    <Heart className={`w-5 h-5 ${isLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
                  </button>
                </div>

                <Link
                  href="/cart"
                  onClick={closeDeviceModal}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#06392f]/25 bg-white px-5 py-2.5 text-xs sm:text-sm font-bold text-[#06392f] transition hover:border-[#06392f] hover:bg-[#e8f5f1]"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{cartCount > 0 ? `Go to Cart (${cartCount})` : 'Go to Cart'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                {/* Trust Badges Bar */}
                <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                  <span className="flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5 text-emerald-700" /> Free Nationwide Delivery
                  </span>
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" /> 6-Month Warranty
                  </span>
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" /> Tested
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
