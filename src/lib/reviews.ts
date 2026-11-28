'use client';

import { api } from '@/lib/api';
import { ReviewItem } from '@/types';

export type { ReviewItem };

const STORAGE_KEY = 'stwis_customer_reviews';

/**
 * Fetch reviews from backend API (source of truth).
 */
export async function fetchLiveReviews(params?: {
  search?: string;
  rating?: string;
  product_reference?: string;
}): Promise<ReviewItem[]> {
  try {
    const res = await api.getReviews(params);
    if (res.success && res.data && Array.isArray(res.data.reviews)) {
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(res.data.reviews));
        } catch {
          // ignore
        }
      }
      return res.data.reviews;
    }
  } catch (err) {
    console.error('Failed to fetch live reviews from backend:', err);
  }

  // If offline/error, return cached reviews from last live backend fetch
  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
  }

  return [];
}

/**
 * Retrieve cached reviews synchronously (for initial render before network completes)
 */
export function getStoredReviews(): ReviewItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Save reviews to local cache and dispatch update event across tabs/components
 */
export function persistReviews(reviews: ReviewItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
    window.dispatchEvent(new Event('stwis_reviews_updated'));
  } catch (err) {
    console.error('Failed to persist reviews:', err);
  }
}

/**
 * Filter reviews for a specific product
 */
export function getProductReviews(productRefOrName: string, reviewsList?: ReviewItem[]): ReviewItem[] {
  const all = reviewsList || getStoredReviews();
  const search = productRefOrName.toLowerCase();
  return all.filter((r) => {
    if (r.product_reference && r.product_reference.toLowerCase() === search) return true;
    if (r.product_name && r.product_name.toLowerCase().includes(search)) return true;
    return false;
  });
}

/**
 * Add a new customer review directly to backend API
 */
export async function addCustomerReview(
  data: Omit<ReviewItem, 'id' | 'reference' | 'created_at'>
): Promise<ReviewItem | null> {
  try {
    const res = await api.submitReview({
      name: data.name,
      comment: data.comment,
      email: data.email,
      rating: data.rating,
      product_reference: data.product_reference,
      product_name: data.product_name,
    });

    if (res.success && res.data?.review) {
      const created = res.data.review;
      const current = getStoredReviews();
      const updated = [created, ...current.filter((r) => r.reference !== created.reference)];
      persistReviews(updated);
      return created;
    }
  } catch (err) {
    console.error('Failed to submit review to backend:', err);
  }

  return null;
}

/**
 * Delete a review by reference or ID on backend API
 */
export async function deleteCustomerReview(refOrId: string | number): Promise<boolean> {
  try {
    const res = await api.deleteReview(refOrId);
    if (res.success) {
      const current = getStoredReviews();
      const updated = current.filter((r) => r.reference !== refOrId && r.id !== refOrId);
      persistReviews(updated);
      return true;
    }
  } catch (err) {
    console.error('Failed to delete review on backend:', err);
  }

  return false;
}
