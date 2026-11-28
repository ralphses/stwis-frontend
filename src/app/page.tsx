'use client';

import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Product } from '@/types';
import { HeroBanner } from '@/components/home/HeroBanner';
import { CategoryCards } from '@/components/home/CategoryCards';
import { FeaturedDevices } from '@/components/home/FeaturedDevices';
import { DealsBanner } from '@/components/home/DealsBanner';
import { CustomerReviews } from '@/components/home/CustomerReviews';

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const res = await api.getHome();
        let homeProducts: Product[] = [];
        let homeCategories: any[] = [];
        if (res.success && res.data) {
          homeProducts = res.data.featuredProducts || [];
          homeCategories = res.data.categories || [];
        }

        if (homeProducts.length === 0) {
          const shopRes = await api.getShop({ quantity: 5 });
          if (shopRes.success && shopRes.data && Array.isArray(shopRes.data.products)) {
            homeProducts = shopRes.data.products;
          }
        }

        setProducts(homeProducts.slice(0, 5));
        setCategories(homeCategories);
      } catch (err) {
        console.error('Failed to load home storefront:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  return (
    <div className="space-y-4 sm:space-y-6 pb-8">
      {/* 1. Hero Section */}
      <HeroBanner />

      {/* 2. Category Quick Cards & Mobile Pills */}
      <CategoryCards categories={categories} />

      {/* 3. Featured Products Section */}
      <FeaturedDevices apiProducts={products} loading={loading} />

      {/* 5. Today's Product Deals Promotional Banner */}
      <DealsBanner />

      {/* 6. Customer Testimonials & Reviews */}
      <CustomerReviews />
    </div>
  );
}
