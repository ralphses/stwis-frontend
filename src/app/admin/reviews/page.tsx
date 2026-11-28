'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminSignOutModal } from '@/components/admin/AdminSignOutModal';
import { ReviewsKpiCards } from '@/components/admin/ReviewsKpiCards';
import { ReviewsTable } from '@/components/admin/ReviewsTable';
import { ReviewDeleteModal } from '@/components/admin/ReviewDeleteModal';
import { 
  Star, 
  Search, 
  RefreshCw, 
  Menu, 
  LogOut, 
  CheckCircle2, 
  SlidersHorizontal,
  X
} from 'lucide-react';
import { isAdminRole, canAccessAdminPage } from '@/lib/auth';
import { fetchLiveReviews, getStoredReviews, deleteCustomerReview, ReviewItem } from '@/lib/reviews';

export default function AdminReviewsPage() {
  const router = useRouter();
  const { user, logout, isAuthenticated } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showSignOutModal, setShowSignOutModal] = useState(false);

  // Reviews State
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [ratingFilter, setRatingFilter] = useState<'All' | '5' | '4' | '3' | 'low'>('All');
  const [reviewToDelete, setReviewToDelete] = useState<ReviewItem | null>(null);
  const [notification, setNotification] = useState<string | null>(null);
  const [loadingReviews, setLoadingReviews] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Auth Guard
  useEffect(() => {
    if (mounted) {
      if (!isAuthenticated || !user) {
        router.push('/admin/login');
      } else if (!isAdminRole(user.role)) {
        router.push('/admin/login?error=denied');
      } else if (!canAccessAdminPage(user, '/admin/reviews')) {
        router.push('/admin/dashboard?error=restricted');
      }
    }
  }, [isAuthenticated, user, router, mounted]);

  const loadReviews = async () => {
    setLoadingReviews(true);
    try {
      const live = await fetchLiveReviews();
      setReviews(live);
    } catch {
      setReviews(getStoredReviews());
    } finally {
      setLoadingReviews(false);
    }
  };

  useEffect(() => {
    if (mounted) {
      loadReviews();
      const handleUpdate = () => loadReviews();
      window.addEventListener('stwis_reviews_updated', handleUpdate);
      return () => window.removeEventListener('stwis_reviews_updated', handleUpdate);
    }
  }, [mounted]);

  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification(null);
    }, 3000);
  };

  const handleSignOutConfirm = () => {
    logout();
    router.push('/admin/login');
  };

  const handleDeletePrompt = (review: ReviewItem) => {
    setReviewToDelete(review);
  };

  const handleConfirmDelete = async (review: ReviewItem) => {
    const success = await deleteCustomerReview(review.reference || review.id);
    if (success) {
      setReviews((prev) => prev.filter((r) => r.reference !== review.reference && r.id !== review.id));
      showToast(`Deleted review from ${review.name}`);
    } else {
      showToast('Review could not be removed');
    }
    setReviewToDelete(null);
  };

  // Filtered reviews
  const filteredReviews = useMemo(() => {
    return reviews.filter((r) => {
      // Rating filter
      if (ratingFilter === '5' && r.rating !== 5) return false;
      if (ratingFilter === '4' && r.rating !== 4) return false;
      if (ratingFilter === '3' && r.rating !== 3) return false;
      if (ratingFilter === 'low' && r.rating > 2) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = r.name?.toLowerCase().includes(q);
        const matchEmail = r.email?.toLowerCase().includes(q);
        const matchProduct = r.product_name?.toLowerCase().includes(q);
        const matchComment = r.comment?.toLowerCase().includes(q);
        const matchTitle = r.title?.toLowerCase().includes(q);
        return matchName || matchEmail || matchProduct || matchComment || matchTitle;
      }

      return true;
    });
  }, [reviews, searchQuery, ratingFilter]);

  if (!mounted || !user || !isAdminRole(user.role)) return null;

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar Navigation */}
      <AdminSidebar
        user={user}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onSignOutClick={() => setShowSignOutModal(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top Header */}
        <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-4 sm:px-8 shrink-0">
          <div className="flex items-center gap-3">
            <button
              className="md:hidden text-slate-600 hover:text-slate-900 p-2 rounded-xl hover:bg-slate-100 transition cursor-pointer"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-500 fill-amber-400 hidden sm:block" />
              <h1 className="font-bold text-slate-800 text-base sm:text-lg">Customer Reviews</h1>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-6">
            <button
              onClick={loadReviews}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
              title="Refresh reviews list"
            >
              <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="text-right hidden sm:block">
                <p className="font-bold text-slate-800 text-xs">{user.name}</p>
                <p className="text-slate-500 text-[10px] capitalize">{(user.role || '').replace('_', ' ')}</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs sm:text-sm shrink-0">
                {user.name?.charAt(0)}
              </div>
              <button
                onClick={() => setShowSignOutModal(true)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-1.5 rounded-xl text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200/80 transition shadow-2xs cursor-pointer group"
                title="Sign out of Admin Dashboard"
              >
                <LogOut className="w-3.5 h-3.5 text-rose-600 group-hover:text-rose-700 transition" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </div>
        </header>

        {/* Toast Notification */}
        {notification && (
          <div className="fixed top-18 right-4 sm:right-8 z-50 bg-[#06392f] text-white px-4 py-2.5 rounded-2xl shadow-xl flex items-center gap-2 text-xs font-medium animate-in slide-in-from-top-2 duration-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{notification}</span>
          </div>
        )}

        {/* Scrollable Content Viewport */}
        <div className="p-3 sm:p-6 lg:p-8 flex-1 overflow-y-auto space-y-4 sm:space-y-6">
          {/* Header Banner */}
          <div className="bg-linear-to-r from-[#06392f] via-emerald-950 to-[#06392f] rounded-3xl p-6 text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                  Storefront Feedback Control
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-black tracking-tight">Customer Reviews Moderation</h2>
              <p className="text-xs text-emerald-200/80 max-w-xl mt-1">
                Monitor authentic customer ratings, buyer testimonials, and product experiences. Remove or delete inappropriate, spam, or unwanted reviews with single-click moderation.
              </p>
            </div>
          </div>

          {/* KPI Cards */}
          <ReviewsKpiCards reviews={reviews} />

          {/* Search & Rating Filter Bar */}
          <div className="bg-white rounded-2xl sm:rounded-3xl p-3 sm:p-4 border border-slate-200/90 shadow-2xs space-y-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              {/* Search input */}
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search reviews by buyer name, email, product, or keyword..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-9 py-2 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Rating Filters */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 no-scrollbar">
                <span className="text-xs font-semibold text-slate-500 mr-1 flex items-center gap-1 shrink-0">
                  <SlidersHorizontal className="w-3 h-3 text-slate-400" />
                  Rating:
                </span>
                {(
                  [
                    { id: 'All', label: 'All' },
                    { id: '5', label: '5 ★' },
                    { id: '4', label: '4 ★' },
                    { id: '3', label: '3 ★' },
                    { id: 'low', label: '≤ 2 ★' },
                  ] as const
                ).map((rf) => (
                  <button
                    key={rf.id}
                    onClick={() => setRatingFilter(rf.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap shrink-0 border ${
                      ratingFilter === rf.id
                        ? 'bg-[#06392f] text-white border-[#06392f] shadow-2xs'
                        : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border-slate-200'
                    }`}
                  >
                    {rf.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Results counter */}
            <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
              <span>
                Showing <strong className="text-slate-900 font-bold">{filteredReviews.length}</strong> of{' '}
                {reviews.length} reviews
              </span>
              {(searchQuery || ratingFilter !== 'All') && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setRatingFilter('All');
                  }}
                  className="text-xs font-semibold text-emerald-800 hover:underline cursor-pointer"
                >
                  Clear all filters
                </button>
              )}
            </div>
          </div>

          {/* Reviews Table */}
          <ReviewsTable
            reviews={filteredReviews}
            onDeleteReview={handleDeletePrompt}
          />
        </div>
      </main>

      {/* Delete Confirmation Modal */}
      <ReviewDeleteModal
        isOpen={Boolean(reviewToDelete)}
        review={reviewToDelete}
        onClose={() => setReviewToDelete(null)}
        onConfirm={handleConfirmDelete}
      />

      {/* Sign Out Confirmation Modal */}
      <AdminSignOutModal
        isOpen={showSignOutModal}
        onClose={() => setShowSignOutModal(false)}
        onConfirm={handleSignOutConfirm}
      />
    </div>
  );
}
