'use client';

import React, { useEffect, useState, useMemo, use } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Product } from '@/types';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useFavorites } from '@/context/FavoritesContext';
import { ProductCard } from '@/components/product/ProductCard';
import {
  ShoppingBag,
  Star,
  ShieldCheck,
  Truck,
  RotateCcw,
  Check,
  Gavel,
  ChevronRight,
  Heart,
  Eye,
  BadgeCheck,
  Phone,
  MessageSquare,
  ChevronLeft,
  Info,
  Edit3,
} from 'lucide-react';
import { WriteReviewModal } from '@/components/product/WriteReviewModal';
import { fetchLiveReviews, getProductReviews, ReviewItem } from '@/lib/reviews';
import { getSpecificationEntries } from '@/lib/products';

interface ProductDetailPageProps {
  params: Promise<{ reference: string }>;
}

export default function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { reference } = use(params);
  const { addToCart } = useCart();
  const { isAuthenticated, openAuthModal } = useAuth();
  const { isFavorite, toggleFavorite } = useFavorites();

  const [product, setProduct] = useState<Product | null>(null);
  const [similarProducts, setSimilarProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [cartError, setCartError] = useState('');
  const [activeTab, setActiveTab] = useState<'specs' | 'reviews'>('specs');
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [customReviews, setCustomReviews] = useState<ReviewItem[]>([]);

  const [isBiddingOpen, setIsBiddingOpen] = useState(false);
  const [bidderName, setBidderName] = useState('');
  const [bidderPhone, setBidderPhone] = useState('');
  const [bidAmount, setBidAmount] = useState('');
  const [bidSuccess, setBidSuccess] = useState('');
  const [bidError, setBidError] = useState('');

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const res = await api.getProduct(reference);
        if (res.success && res.data && res.data.product) {
          setProduct(res.data.product);
          setSelectedImage(res.data.product.main_image_url || '');
          setSimilarProducts(res.data.similar_products || []);
        }
      } catch (err) {
        if (process.env.NODE_ENV !== 'production') console.error('Error fetching product:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [reference]);

  useEffect(() => {
    if (product) {
      fetchLiveReviews({ product_reference: product.reference }).then((live) => {
        if (live && live.length > 0) {
          setCustomReviews(live);
        } else {
          setCustomReviews(getProductReviews(product.reference || product.title || ''));
        }
      }).catch(() => {
        setCustomReviews(getProductReviews(product.reference || product.title || ''));
      });
    }
  }, [product]);

  const allReviews = useMemo(() => {
    const list: { id: string | number; rating: number; comment?: string; created_at: string; user?: { name: string } }[] = [];
    customReviews.forEach((r) => {
      list.push({
        id: r.id || r.reference,
        rating: r.rating,
        comment: r.comment,
        created_at: r.created_at,
        user: { name: r.name },
      });
    });
    if (product?.reviews) {
      product.reviews.forEach((r) => {
        if (!list.some((existing) => String(existing.id) === String(r.id))) {
          list.push(r);
        }
      });
    }
    return list;
  }, [customReviews, product]);

  const handleAddToCart = async () => {
    if (!product) return;
    const stock = Number(product.quantity);
    setCartError('');
    if (!Number.isFinite(stock) || stock <= 0) {
      setCartError('This product is out of stock.');
      return;
    }
    if (quantity > stock) {
      setCartError(`Only ${stock} unit${stock === 1 ? '' : 's'} available for this product.`);
      return;
    }
    const success = await addToCart(product, quantity);
    if (success) {
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    } else {
      setCartError('This item could not be added. Its stock may have changed.');
    }
  };

  const handlePlaceBid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || !bidAmount || !bidderPhone) return;
    setBidError(''); setBidSuccess('');
    try {
      const res = await api.addToCart(product.reference, 1, {
        place_bid: true,
        bidder_name: bidderName,
        bidder_phone: bidderPhone,
        bid_amount: Number(bidAmount),
      });
      if (res.success) {
        setBidSuccess(res.message || "Bid submitted! We'll contact you shortly.");
        setBidAmount(''); setBidderName(''); setBidderPhone('');
      } else {
        setBidError(res.message || 'Failed to submit bid.');
      }
    } catch {
      setBidError('Error submitting bid. Please try again.');
    }
  };

  const allImages: { id: number; image_url: string }[] = React.useMemo(() => {
    if (!product) return [];
    const seen = new Set<string>();
    const list: { id: number; image_url: string }[] = [];

    if (product.main_image_url && product.main_image_url.trim()) {
      seen.add(product.main_image_url.trim());
      list.push({ id: 0, image_url: product.main_image_url.trim() });
    }

    const rawOthers = (product as any).other_images || product.images || [];
    if (Array.isArray(rawOthers)) {
      rawOthers.forEach((item: any, idx: number) => {
        const url = (typeof item === 'string' ? item : item?.image_url || '')?.trim();
        if (url && !seen.has(url)) {
          seen.add(url);
          list.push({
            id: typeof item === 'object' && item?.id ? item.id : idx + 1,
            image_url: url,
          });
        }
      });
    }

    return list;
  }, [product]);

  const handleThumbnailClick = (url: string, index: number) => {
    setSelectedImage(url);
    setSelectedImageIndex(index);
  };

  const navigateImage = (dir: 'prev' | 'next') => {
    if (!allImages.length) return;
    const newIdx = dir === 'prev'
      ? (selectedImageIndex - 1 + allImages.length) % allImages.length
      : (selectedImageIndex + 1) % allImages.length;
    setSelectedImageIndex(newIdx);
    setSelectedImage(allImages[newIdx].image_url);
  };

  const getSpecs = () => getSpecificationEntries(product?.specifications);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 animate-pulse">
          <div className="lg:col-span-6 space-y-4">
            <div className="aspect-square bg-slate-200 rounded-3xl" />
            <div className="flex gap-3">
              {[...Array(4)].map((_, i) => <div key={i} className="w-16 h-16 bg-slate-200 rounded-xl" />)}
            </div>
          </div>
          <div className="lg:col-span-6 space-y-4">
            <div className="h-4 bg-slate-200 rounded w-1/3" />
            <div className="h-8 bg-slate-200 rounded w-3/4" />
            <div className="h-6 bg-slate-200 rounded w-1/2" />
            <div className="h-24 bg-slate-200 rounded-2xl" />
            <div className="h-12 bg-slate-200 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Info className="w-10 h-10 text-slate-400" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Product Not Found</h2>
        <p className="text-slate-500 text-sm mt-2">The requested item could not be located.</p>
        <Link
          href="/shop"
          className="mt-6 inline-flex items-center gap-2 bg-[#06392f] hover:bg-[#03231d] text-white px-6 py-3 rounded-xl font-semibold text-sm transition"
        >
          <ChevronLeft className="w-4 h-4" /> Back to Shop
        </Link>
      </div>
    );
  }

  const priceVal = typeof product.price === 'string' ? parseFloat(product.price) : product.price;
  const specs = getSpecs();
  const favorited = isFavorite(product.reference);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-14">
      {/* Breadcrumbs */}
      <nav className="flex items-center text-xs text-slate-500 gap-1.5 flex-wrap">
        <Link href="/" className="hover:text-[#06392f] transition">Home</Link>
        <ChevronRight className="w-3 h-3 text-slate-400" />
        <Link href="/shop" className="hover:text-[#06392f] transition">Shop</Link>
        {product.category && (
          <>
            <ChevronRight className="w-3 h-3 text-slate-400" />
            <Link href={`/shop?category=${encodeURIComponent(product.category.name)}`} className="hover:text-[#06392f] transition">
              {product.category.name}
            </Link>
          </>
        )}
        <ChevronRight className="w-3 h-3 text-slate-400" />
        <span className="text-slate-900 font-medium truncate max-w-[200px]">{product.title}</span>
      </nav>

      {/* Main Product Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">

        {/* Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-square w-full rounded-3xl bg-white border border-slate-200/80 overflow-hidden shadow-sm group">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={selectedImage || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80'}
              alt={product.title}
              className="w-full h-full p-3 object-contain transition duration-500 group-hover:scale-[1.02]"
            />
            <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
              {product.featured && (
                <span className="bg-[#06392f] text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-md">
                  Featured
                </span>
              )}
              {product.bidding && (
                <span className="bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-md">
                  <Gavel className="w-3 h-3" /> Bidding Open
                </span>
              )}
            </div>
            <button
              onClick={() => toggleFavorite(product)}
              className={`absolute top-4 right-4 z-10 p-2.5 rounded-full shadow-md transition-all ${
                favorited ? 'bg-white text-rose-500' : 'bg-white/90 text-slate-400 hover:text-rose-500 hover:bg-white'
              }`}
              title={favorited ? 'Remove from favorites' : 'Add to favorites'}
            >
              <Heart className={`w-5 h-5 ${favorited ? 'fill-rose-500' : ''}`} />
            </button>
            {product.views != null && (
              <div className="absolute bottom-4 left-4 flex items-center gap-1.5 bg-black/40 backdrop-blur-sm text-white text-xs px-2.5 py-1 rounded-full">
                <Eye className="w-3 h-3" />
                <span>{product.views.toLocaleString()} views</span>
              </div>
            )}
            {allImages.length > 1 && (
              <>
                <button
                  onClick={() => navigateImage('prev')}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/90 hover:bg-white rounded-full flex items-center justify-center shadow-md transition opacity-0 group-hover:opacity-100 z-10"
                >
                  <ChevronLeft className="w-4 h-4 text-slate-700" />
                </button>
                <button
                  onClick={() => navigateImage('next')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/90 hover:bg-white rounded-full flex items-center justify-center shadow-md transition opacity-0 group-hover:opacity-100 z-10"
                >
                  <ChevronRight className="w-4 h-4 text-slate-700" />
                </button>
              </>
            )}
          </div>

          {allImages.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
              {allImages.map((img, idx) => (
                <button
                  key={img.id}
                  onClick={() => handleThumbnailClick(img.image_url, idx)}
                  className={`w-16 h-16 rounded-xl border-2 overflow-hidden shrink-0 transition ${
                    selectedImageIndex === idx
                      ? 'border-[#06392f] shadow-md ring-1 ring-[#06392f]/20'
                      : 'border-slate-200 hover:border-slate-400'
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.image_url} alt={`View ${idx + 1}`} className="w-full h-full p-1 object-contain" />
                </button>
              ))}
            </div>
          )}

          {/* Trust Badges — Desktop */}
          <div className="hidden lg:grid grid-cols-3 gap-3 text-center text-xs pt-2">
            {[
              { icon: Truck, label: 'Nationwide', sub: 'Doorstep Delivery' },
              { icon: ShieldCheck, label: '100% Genuine', sub: 'Inspected Quality' },
              { icon: RotateCcw, label: 'Safe Returns', sub: 'Guaranteed Support' },
            ].map(({ icon: Icon, label, sub }) => (
              <div key={label} className="p-3 bg-white rounded-xl border border-slate-100 flex flex-col items-center gap-1 shadow-xs">
                <Icon className="w-5 h-5 text-emerald-700" />
                <span className="font-semibold text-slate-800 text-[11px]">{label}</span>
                <span className="text-[10px] text-slate-400">{sub}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Details & Purchase */}
        <div className="lg:col-span-6 space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-xs font-bold text-[#06392f] uppercase tracking-wider bg-emerald-50 border border-emerald-200/60 px-3 py-1 rounded-full">
              {product.category?.name || 'Electronics'}
            </span>
            <div className="flex items-center gap-1 text-xs">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-3.5 h-3.5 ${i < Math.round(product.current_rating || 5) ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
                />
              ))}
              <span className="font-semibold text-slate-700 ml-1">{product.current_rating || 5}.0</span>
              <span className="text-slate-400">({allReviews.length} review{allReviews.length !== 1 ? 's' : ''})</span>
            </div>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-snug">
            {product.title}
          </h1>

          {product.state && (
            <div className="flex items-center gap-2">
              <BadgeCheck className="w-4 h-4 text-emerald-600" />
              <span className="text-sm font-semibold text-emerald-700 capitalize">{product.state}</span>
              <span className="text-xs text-slate-400">— Tested &amp; Verified by Stwis</span>
            </div>
          )}

          {/* Pricing */}
          <div className="p-5 bg-gradient-to-br from-[#042820] to-[#06392f] rounded-2xl text-white shadow-lg">
            <div className="flex items-end justify-between">
              <div>
                <span className="text-xs font-medium text-emerald-300/80 block mb-0.5">Selling Price</span>
                <span className="text-3xl font-black tracking-tight">
                  &#8358;{priceVal ? priceVal.toLocaleString('en-NG', { minimumFractionDigits: 2 }) : '0.00'}
                </span>
              </div>
              {product.minimum_bidding && (
                <div className="text-right">
                  <span className="text-[11px] font-semibold text-amber-300 block">Min. Bid</span>
                  <span className="text-lg font-bold text-amber-300">
                    &#8358;{Number(product.minimum_bidding).toLocaleString('en-NG')}
                  </span>
                </div>
              )}
            </div>
          </div>

          {product.description && (
            <p className="text-slate-600 text-sm leading-relaxed">{product.description}</p>
          )}

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80">
            <h3 className="text-sm font-bold text-slate-900 mb-1">What&apos;s Included</h3>
            <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-line">
              {product.included_items || 'Included items not specified.'}
            </p>
          </div>

          {/* Quantity & Cart */}
          <div className="space-y-3 pt-1">
            <p className={`text-sm font-bold ${Number(product.quantity) > 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
              {Number.isFinite(Number(product.quantity)) && Number(product.quantity) > 0 ? `${product.quantity} in stock` : 'Out of stock'}
            </p>
            <div className="flex items-center gap-3">
              <div className="flex items-center border border-slate-200 rounded-xl bg-white overflow-hidden shadow-xs">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-3.5 py-3 text-slate-600 hover:bg-slate-50 font-bold transition text-base">&#8722;</button>
                <span className="px-4 py-3 text-sm font-bold text-slate-900 min-w-[2.5rem] text-center">{quantity}</span>
                <button onClick={() => setQuantity(Math.min(Number(product.quantity) || 1, quantity + 1))} disabled={!Number.isFinite(Number(product.quantity)) || Number(product.quantity) <= 0 || quantity >= Number(product.quantity)} className="px-3.5 py-3 text-slate-600 hover:bg-slate-50 font-bold transition text-base disabled:opacity-40">+</button>
              </div>
              <button
                onClick={handleAddToCart}
                disabled={added || !Number.isFinite(Number(product.quantity)) || Number(product.quantity) <= 0}
                className={`flex-1 py-3.5 px-5 rounded-xl font-bold text-sm transition flex items-center justify-center gap-2 shadow-sm cursor-pointer ${
                  added ? 'bg-emerald-600 text-white' : Number(product.quantity) > 0 ? 'bg-[#06392f] hover:bg-[#03231d] text-white' : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                {added ? <><Check className="w-4 h-4" /> Added!</> : <><ShoppingBag className="w-4 h-4" /> Add to Cart</>}
              </button>
              <button
                onClick={() => toggleFavorite(product)}
                className={`p-3.5 rounded-xl border transition shadow-xs cursor-pointer ${
                  favorited ? 'bg-rose-50 border-rose-200 text-rose-500' : 'bg-white border-slate-200 text-slate-400 hover:border-rose-200 hover:text-rose-400'
                }`}
                title={favorited ? 'Remove from favorites' : 'Save to favorites'}
              >
                <Heart className={`w-5 h-5 ${favorited ? 'fill-rose-500' : ''}`} />
              </button>
            </div>
            {cartError && <p className="text-xs font-semibold text-rose-600">{cartError}</p>}

            <a
              href={`https://wa.me/2348000000000?text=Hi%20Stwis!%20I'm%20interested%20in%20${encodeURIComponent(product.title)}%20(Ref:%20${product.reference})`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 px-5 rounded-xl border border-slate-200 bg-white hover:border-[#06392f]/40 text-slate-700 font-semibold text-sm transition flex items-center justify-center gap-2 shadow-xs"
            >
              <MessageSquare className="w-4 h-4 text-[#06392f]" />
              Enquire via WhatsApp
            </a>
          </div>

          {/* Live Bidding */}
          {product.bidding && (
            <div className="border border-amber-200/80 bg-amber-50/60 p-4 rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-amber-100 rounded-xl flex items-center justify-center">
                    <Gavel className="w-4 h-4 text-amber-600" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">Live Bidding</h4>
                    <p className="text-[11px] text-slate-500">Negotiate your best price</p>
                  </div>
                </div>
                <button onClick={() => setIsBiddingOpen(!isBiddingOpen)} className="text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-lg transition cursor-pointer">
                  {isBiddingOpen ? 'Cancel' : 'Place Bid'}
                </button>
              </div>
              {isBiddingOpen && (
                <form onSubmit={handlePlaceBid} className="pt-2 space-y-2.5 border-t border-amber-200/60">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input type="text" placeholder="Your full name" value={bidderName} onChange={(e) => setBidderName(e.target.value)} required className="w-full bg-white border border-amber-200 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-amber-500" />
                    <div className="relative flex items-center">
                      <Phone className="absolute left-3 w-3.5 h-3.5 text-slate-400" />
                      <input type="tel" placeholder="Phone (SMS Alert)" value={bidderPhone} onChange={(e) => setBidderPhone(e.target.value)} required className="w-full bg-white border border-amber-200 rounded-xl pl-8 pr-3 py-2.5 text-xs focus:outline-none focus:border-amber-500" />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <input type="number" placeholder={`Your bid (Min: ${Number(product.minimum_bidding || 1000).toLocaleString('en-NG')})`} value={bidAmount} onChange={(e) => setBidAmount(e.target.value)} required className="flex-1 bg-white border border-amber-200 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-amber-500" />
                    <button type="submit" className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap">Submit Offer</button>
                  </div>
                  {bidSuccess && <p className="text-xs text-emerald-600 font-semibold flex items-center gap-1"><Check className="w-3.5 h-3.5" />{bidSuccess}</p>}
                  {bidError && <p className="text-xs text-red-600 font-semibold">{bidError}</p>}
                </form>
              )}
            </div>
          )}

          {/* Trust Badges — Mobile */}
          <div className="lg:hidden grid grid-cols-3 gap-2.5 text-center text-xs">
            {[
              { icon: Truck, label: 'Nationwide', sub: 'Delivery' },
              { icon: ShieldCheck, label: '100% Genuine', sub: 'Verified' },
              { icon: RotateCcw, label: 'Safe Returns', sub: 'Supported' },
            ].map(({ icon: Icon, label, sub }) => (
              <div key={label} className="p-3 bg-white rounded-xl border border-slate-100 flex flex-col items-center gap-1">
                <Icon className="w-5 h-5 text-emerald-700" />
                <span className="font-semibold text-slate-800 text-[10px]">{label}</span>
                <span className="text-[10px] text-slate-400">{sub}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border border-slate-200/80 rounded-3xl overflow-hidden shadow-xs">
        <div className="border-b border-slate-200 flex">
          {(['specs', 'reviews'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-4 text-sm font-semibold transition ${
                activeTab === tab ? 'text-[#06392f] border-b-2 border-[#06392f] bg-emerald-50/40' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab === 'specs' ? 'Specifications' : `Reviews (${allReviews.length})`}
            </button>
          ))}
        </div>
        <div className="p-6">
          {activeTab === 'specs' && (
            specs.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-0">
                {specs.map(({ label, value }) => (
                  <div key={`${label}-${value}`} className="flex justify-between items-center py-3 text-sm border-b border-slate-100">
                    <span className="text-slate-500 font-medium capitalize">{label.replace(/_/g, ' ')}</span>
                    <span className="font-semibold text-slate-900 text-right max-w-[60%]">{value}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-slate-400">
                <Info className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No specifications available for this product.</p>
              </div>
            )
          )}
          {activeTab === 'reviews' && (
            <div className="space-y-6">
              {/* Review Summary & CTA */}
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center text-amber-500">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <span className="font-bold text-slate-900 text-sm">
                      {allReviews.length > 0
                        ? (allReviews.reduce((acc, r) => acc + (r.rating || 5), 0) / allReviews.length).toFixed(1)
                        : '5.0'} out of 5
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Based on {allReviews.length} customer review{allReviews.length !== 1 ? 's' : ''}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsReviewModalOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-[#06392f] hover:bg-[#042820] transition shadow-xs cursor-pointer self-start sm:self-auto"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Write a Review</span>
                </button>
              </div>

              {allReviews.length > 0 ? (
                <div className="space-y-4">
                  {allReviews.map((review) => (
                    <div key={review.id} className="flex gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className="w-9 h-9 rounded-xl bg-[#06392f]/10 text-[#06392f] font-bold text-sm flex items-center justify-center shrink-0">
                        {review.user?.name?.charAt(0) || 'U'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1 flex-wrap gap-1">
                          <span className="text-sm font-semibold text-slate-900">{review.user?.name || 'Verified Buyer'}</span>
                          <div className="flex items-center gap-0.5">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} className={`w-3 h-3 ${i < review.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                            ))}
                          </div>
                        </div>
                        {review.comment && <p className="text-sm text-slate-600">{review.comment}</p>}
                        <span className="text-[11px] text-slate-400 mt-1 block">
                          {new Date(review.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-slate-400 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                  <Star className="w-8 h-8 mx-auto mb-2 opacity-30 text-amber-500" />
                  <p className="text-sm font-medium text-slate-700">No reviews yet</p>
                  <p className="text-xs text-slate-400 mt-1 mb-4">Be the first to share your experience with this certified device.</p>
                  <button
                    type="button"
                    onClick={() => setIsReviewModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-[#06392f] bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 transition cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Write the First Review</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Similar Products */}
      {similarProducts.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-extrabold text-slate-900">You Might Also Like</h3>
            <Link href={`/shop?category=${encodeURIComponent(product.category?.name || '')}`} className="text-sm font-semibold text-[#06392f] hover:underline flex items-center gap-1">
              See More <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {similarProducts.slice(0, 4).map((p) => (
              <ProductCard key={p.id || p.reference} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Write Review Modal */}
      {product && (
        <WriteReviewModal
          isOpen={isReviewModalOpen}
          onClose={() => setIsReviewModalOpen(false)}
          productName={product.title}
          productReference={product.reference}
          productImage={product.images?.[0]?.image_url}
          category={product.category?.name}
          onReviewSubmitted={(newRev) => {
            setCustomReviews((prev) => [newRev, ...prev]);
          }}
        />
      )}
    </div>
  );
}
