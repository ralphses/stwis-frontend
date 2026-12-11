'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { normalizeRole } from '@/lib/auth';
import { SupportLinks } from '@/components/support/SupportLinks';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);
  const pathname = usePathname();
  const { user, isAuthenticated } = useAuth();
  const showPartnerApplication = isAuthenticated && normalizeRole(user?.role) === 'customer';

  // Don't render footer on admin routes
  if (pathname && pathname.startsWith('/admin')) {
    return null;
  }

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      const res = await api.subscribeNewsletter(email);
      if (res.success) {
        setSubscribed(true);
        setEmail('');
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="bg-[#072821] text-emerald-100 text-xs mt-16 border-t border-emerald-900/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 lg:gap-10">
          {/* Brand Column */}
          <div className="col-span-2 md:col-span-1 space-y-3">
            <Link href="/" className="inline-block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo.png"
                alt="Stwis"
                className="h-8 w-auto brightness-0 invert object-contain"
              />
            </Link>
            <p className="text-emerald-300/80 text-xs font-normal">
              Quality Products. Better Prices.
            </p>
          </div>

          {/* Shop */}
          <div className="space-y-3">
            <h4 className="text-white font-semibold text-xs tracking-wider uppercase">
              Shop
            </h4>
            <ul className="space-y-2 text-emerald-200/80">
              <li><Link href="/shop?category=Phones" className="hover:text-white transition">Phones</Link></li>
              <li><Link href="/shop?category=Laptops" className="hover:text-white transition">Laptops</Link></li>
              <li><Link href="/shop?category=Desktops" className="hover:text-white transition">Desktops</Link></li>
              <li><Link href="/shop?category=Accessories" className="hover:text-white transition">Accessories</Link></li>
              <li><Link href="/shop?deals=true" className="hover:text-white transition">Deals</Link></li>
            </ul>
          </div>

          {/* Customer Support */}
          <div className="space-y-3">
            <h4 className="text-white font-semibold text-xs tracking-wider uppercase">
              Customer Support
            </h4>
            <ul className="space-y-2 text-emerald-200/80">
              <li><Link href="/dashboard" className="hover:text-white transition">Track Order</Link></li>
              <li><Link href="/shop" className="hover:text-white transition">Warranty</Link></li>
              <li><Link href="/shop" className="hover:text-white transition">Returns & Refunds</Link></li>
              <li><Link href="/shop" className="hover:text-white transition">FAQs</Link></li>
              <li><SupportLinks className="hover:text-white transition" /></li>
            </ul>
          </div>

          {/* Company */}
          <div className="space-y-3">
            <h4 className="text-white font-semibold text-xs tracking-wider uppercase">
              Company
            </h4>
            <ul className="space-y-2 text-emerald-200/80">
              <li><Link href="/shop" className="hover:text-white transition">About Stwis</Link></li>
              <li><Link href="/shop" className="hover:text-white transition">Our Process</Link></li>
              {showPartnerApplication && <li><Link href="/become-a-partner" className="hover:text-white transition">Become a Partner</Link></li>}
              <li><Link href="/terms-of-service" className="hover:text-white transition">Terms & Conditions</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-white transition">Privacy Policy</Link></li>
            </ul>
          </div>

          {/* Stay Connected */}
          <div className="col-span-2 md:col-span-1 space-y-3">
            <h4 className="text-white font-semibold text-xs tracking-wider uppercase">
              Stay Connected
            </h4>
            <p className="text-emerald-200/80 text-[11px] leading-relaxed">
              Get updates on new arrivals and special deals.
            </p>

            {subscribed ? (
              <div className="flex items-center gap-1.5 text-emerald-300 text-xs bg-emerald-900/60 p-2.5 rounded-xl border border-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>Subscribed!</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                  className="w-full bg-white/10 border border-emerald-700/60 rounded-xl pl-3 pr-10 py-2 text-xs text-white placeholder-emerald-300/50 focus:outline-none focus:border-emerald-400 transition"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="absolute right-1 top-1/2 -translate-y-1/2 bg-[#0a4d3f] hover:bg-[#0e5c4c] text-white p-1.5 rounded-lg transition"
                  aria-label="Subscribe"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            )}

            {/* Social Icons */}
            <div className="flex items-center space-x-3 pt-2 text-emerald-300">
              {/* Instagram */}
              <a href="#" className="hover:text-white transition p-1.5 bg-white/5 rounded-lg" aria-label="Instagram">
                <svg className="w-3.5 h-3.5 fill-none stroke-current stroke-2" viewBox="0 0 24 24">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
                </svg>
              </a>
              {/* TikTok */}
              <a href="#" className="hover:text-white transition p-1.5 bg-white/5 rounded-lg" aria-label="TikTok">
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-1.01-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.24 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/>
                </svg>
              </a>
              {/* YouTube */}
              <a href="#" className="hover:text-white transition p-1.5 bg-white/5 rounded-lg" aria-label="YouTube">
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                </svg>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom copyright line */}
        <div className="border-t border-emerald-900/60 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-emerald-300/70 gap-3">
          <p>© {new Date().getFullYear()} Stwis. All rights reserved.</p>
          <div className="flex space-x-6">
            <Link href="/privacy-policy" className="hover:text-white transition">Privacy Policy</Link>
            <Link href="/terms-of-service" className="hover:text-white transition">Terms of Service</Link>
            <span className="hover:text-white cursor-pointer transition">Security</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
