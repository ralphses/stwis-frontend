'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { Search, User, Menu, X, Truck, ShieldCheck, Headphones, ShoppingCart, Heart, BadgeCheck, LogOut, Store } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useFavorites } from '@/context/FavoritesContext';
import { getDashboardPath, normalizeRole, isAdminRole, isPartnerRole } from '@/lib/auth';

const ANNOUNCEMENT_ITEMS = [
  { icon: ShieldCheck, text: 'NEW & USED PRODUCTS', highlight: true },
  { icon: BadgeCheck, text: 'TESTED & VERIFIED', highlight: false },
  { icon: Truck, text: 'NATIONWIDE DELIVERY', highlight: false },
  { icon: ShieldCheck, text: 'WARRANTY AVAILABLE', highlight: false },
  { icon: Headphones, text: '24/7 SUPPORT', highlight: false },
];

export const Navbar: React.FC = () => {
  const router = useRouter();
  const { cartCount } = useCart();
  const { user, isAuthenticated, openAuthModal, logout } = useAuth();
  const { favoritesCount } = useFavorites();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setMounted(true);
  }, []);

  const displayCount = mounted ? cartCount : 0;
  const normalizedUserRole = normalizeRole(user?.role);
  const showPartnerApplication = mounted && isAuthenticated && normalizedUserRole === 'customer';

  // Don't render navbar on admin routes
  if (pathname && pathname.startsWith('/admin')) {
    return null;
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/shop?keyword=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'Phones', href: '/shop?category=Phones' },
    { label: 'Laptops', href: '/shop?category=Laptops' },
    { label: 'Desktops', href: '/shop?category=Desktops' },
    { label: 'Accessories', href: '/shop?category=Accessories' },
    { label: 'Deals', href: '/shop?category=Deals' },
  ];

  return (
    <header className="w-full sticky top-0 z-40 bg-white">
      {/* Top Announcement Bar */}
      <div className="bg-[#042820] text-emerald-50 text-[11px] sm:text-xs py-2 px-3 sm:px-4 transition-colors overflow-hidden">
        {/* Desktop View: Centered, clean layout with all items */}
        <div className="hidden lg:flex max-w-7xl mx-auto items-center justify-center space-x-6 xl:space-x-8 text-emerald-100/90 font-medium tracking-wide">
          {ANNOUNCEMENT_ITEMS.map((item, idx) => (
            <React.Fragment key={idx}>
              {idx > 0 && <span className="text-emerald-700/60 select-none">|</span>}
              <div
                className={`flex items-center gap-1.5 uppercase tracking-wider ${
                  item.highlight
                    ? 'font-bold text-white'
                    : 'font-semibold text-emerald-100'
                }`}
              >
                <item.icon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{item.text}</span>
              </div>
            </React.Fragment>
          ))}
        </div>

        {/* Mobile & Tablet View: Smooth marquee displaying full information */}
        <div className="lg:hidden relative overflow-hidden w-full select-none">
          {/* Subtle edge fades for luxury look */}
          <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-6 bg-gradient-to-r from-[#042820] to-transparent z-10" />
          <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-6 bg-gradient-to-l from-[#042820] to-transparent z-10" />

          <div className="flex animate-marquee [animation-duration:25s] hover:[animation-play-state:paused] active:[animation-play-state:paused] whitespace-nowrap">
            {/* Duplicated in 4 sets so 0% to -50% translation is completely seamless on any screen */}
            {[0, 1, 2, 3].map((setIndex) => (
              <div key={setIndex} className="flex items-center shrink-0">
                {ANNOUNCEMENT_ITEMS.map((item, idx) => (
                  <div key={idx} className="flex items-center">
                    <div
                      className={`flex items-center gap-1.5 uppercase tracking-wider px-2.5 sm:px-3 ${
                        item.highlight
                          ? 'font-bold text-white'
                          : 'font-semibold text-emerald-100'
                      }`}
                    >
                      <item.icon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{item.text}</span>
                    </div>
                    <span className="text-emerald-700/60">•</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="border-b border-slate-100/80 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4 sm:gap-6">
          {/* Mobile hamburger menu */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-1.5 text-slate-700 hover:text-slate-900 rounded-lg"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          {/* Logo */}
          <Link href="/" className="flex items-center shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="Stwis Logo"
              className="h-8 sm:h-9 w-auto object-contain"
            />
          </Link>

          {/* Desktop Nav Links (Without dropdown icons as requested) */}
          <nav className="hidden lg:flex items-center space-x-6 xl:space-x-7 text-[14px] font-semibold text-slate-800">
            {navLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="hover:text-[#06392f] transition-colors py-1 relative inline-flex items-center"
              >
                <span>{item.label}</span>
                {item.label === 'Deals' && (
                  <sup className="ml-1 -top-2 bg-[#de2b20] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase leading-none shadow-2xs">
                    Hot
                  </sup>
                )}
              </a>
            ))}
          </nav>

          {/* Desktop Search Bar */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-sm lg:max-w-md relative items-center">
            <div className="w-full relative flex items-center">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
              <input
                type="text"
                placeholder="Search for products, brands, models..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#f1f4f5] hover:bg-[#ebf0f1] focus:bg-white text-slate-800 placeholder:text-slate-400 text-xs sm:text-sm rounded-full pl-10 pr-4 py-2.5 outline-none border border-transparent focus:border-[#06392f] transition shadow-2xs"
              />
            </div>
          </form>

          {/* Action Area: Auth / Profile, Wishlist, Cart */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Become a Partner / Partner Portal Button */}
            {normalizedUserRole === 'partner' && (
              <Link href="/partner/dashboard" className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-[#06392f] border border-emerald-200/80 hover:bg-emerald-100 hover:text-[#03241e] transition shadow-2xs whitespace-nowrap">
                <Store className="w-3.5 h-3.5 text-emerald-700" />
                <span>Partner Portal</span>
              </Link>
            )}
            {showPartnerApplication && (
              <Link href="/become-a-partner" className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-[#06392f] border border-emerald-200/80 hover:bg-emerald-100 hover:text-[#03241e] transition shadow-2xs whitespace-nowrap">
                <Store className="w-3.5 h-3.5 text-emerald-700" />
                <span>Become a Partner</span>
              </Link>
            )}

            {!isAuthenticated ? (
              <button
                type="button"
                onClick={() => openAuthModal('signin')}
                className="bg-[#06392f] hover:bg-[#03241e] text-white text-xs sm:text-sm font-semibold px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full transition shadow-xs hover:shadow-sm cursor-pointer"
              >
                Sign In
              </button>
            ) : (
              /* User Profile with Dropdown */
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="p-2 text-slate-700 hover:text-[#06392f] hover:bg-slate-50 rounded-full transition hidden sm:flex items-center justify-center cursor-pointer"
                  aria-label="User Account"
                >
                  <User className="w-5 h-5 stroke-[1.8]" />
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in duration-150">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <div className="flex items-center justify-between gap-1.5">
                        <p className="text-xs font-bold text-slate-900 truncate">{user?.name || 'User'}</p>
                        {user?.role && (
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider shrink-0 ${
                            normalizeRole(user.role) === 'superadmin' ? 'bg-violet-100 text-violet-700' :
                            normalizeRole(user.role) === 'admin' ? 'bg-emerald-100 text-emerald-700' :
                            normalizeRole(user.role) === 'partner' ? 'bg-amber-100 text-amber-700' :
                            'bg-slate-100 text-slate-600'
                          }`}>
                            {user.role}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
                    </div>
                    <Link
                      href={getDashboardPath(user?.role)}
                      onClick={() => setUserDropdownOpen(false)}
                      className="block px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-[#06392f]"
                    >
                      {isAdminRole(user?.role) ? 'Admin Dashboard' : isPartnerRole(user?.role) ? 'Partner Portal' : 'My Orders & Account'}
                    </Link>
                    <a
                      href="mailto:support@stwis.com"
                      onClick={() => setUserDropdownOpen(false)}
                      className="block px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-[#06392f]"
                    >
                      Contact Support
                    </a>
                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        logout();
                      }}
                      className="w-full text-left px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center gap-1.5 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Love / Wishlist Icon */}
            <Link
              href="/favorites"
              className="relative p-2 text-slate-700 hover:text-[#06392f] hover:bg-slate-50 rounded-full transition flex items-center justify-center"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5 stroke-[1.8]" />
              {mounted && favoritesCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-rose-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center ring-2 ring-white">
                  {favoritesCount}
                </span>
              )}
            </Link>

            {/* Cart Icon with badge */}
            <Link
              href="/cart"
              className="relative p-2 text-slate-700 hover:text-[#06392f] hover:bg-slate-50 rounded-full transition flex items-center justify-center"
              aria-label="Cart"
            >
              <ShoppingCart className="w-5 h-5 stroke-[1.8]" />
              {displayCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-[#06392f] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center ring-2 ring-white">
                  {displayCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile Search Bar Row */}
      <div className="md:hidden px-4 py-2 bg-white border-b border-slate-100">
        <form onSubmit={handleSearch} className="relative">
          <input
            type="text"
            placeholder="Search for products, brands..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 text-slate-800 text-xs rounded-full pl-9 pr-4 py-2 outline-none border border-slate-200 focus:border-[#0a382f]"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </form>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-5 pt-3 pb-5 space-y-3 shadow-lg">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Menu</div>
          {normalizedUserRole === 'partner' && (
            <Link href="/partner/dashboard" onClick={() => setMobileMenuOpen(false)} className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-emerald-50 text-[#06392f] border border-emerald-200/80 font-semibold text-xs transition">
              <span className="flex items-center gap-2"><Store className="w-4 h-4 text-emerald-700" />Partner Portal</span>
              <span className="text-[10px] bg-emerald-700 text-white px-2 py-0.5 rounded-full font-bold">Portal</span>
            </Link>
          )}
          {showPartnerApplication && (
            <Link href="/become-a-partner" onClick={() => setMobileMenuOpen(false)} className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-emerald-50 text-[#06392f] border border-emerald-200/80 font-semibold text-xs transition">
              <span className="flex items-center gap-2"><Store className="w-4 h-4 text-emerald-700" />Become a Partner</span>
              <span className="text-[10px] bg-emerald-700 text-white px-2 py-0.5 rounded-full font-bold">Sell</span>
            </Link>
          )}
          <nav className="flex flex-col space-y-2 text-sm font-medium text-slate-700">
            {navLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 hover:bg-slate-50 rounded-lg text-slate-800 inline-flex items-center"
              >
                <span>{item.label}</span>
                {item.label === 'Deals' && (
                  <sup className="ml-1.5 -top-1.5 bg-[#de2b20] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase leading-none shadow-2xs">
                    Hot
                  </sup>
                )}
              </a>
            ))}

            <div className="border-t border-slate-100 pt-3 mt-2">
              <div className="space-y-1">
                <a
                  href="mailto:support@stwis.com"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 hover:bg-slate-50 rounded-lg text-slate-700 text-xs"
                >
                  <Headphones className="w-4 h-4" /> Contact Support
                </a>

                {isAuthenticated && (
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      logout();
                    }}
                    className="w-full text-left flex items-center gap-2 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg text-xs"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                )}
              </div>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

