'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Home, Package, User, RefreshCcw, ShoppingCart, ShieldCheck, LucideIcon } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { normalizeRole, getDashboardPath } from '@/lib/auth';
import { Suspense } from 'react';

interface NavItem {
  label: string;
  href?: string;
  action?: () => void;
  icon: LucideIcon;
  isActive: () => boolean;
  count?: number;
}

const MobileBottomNavContent: React.FC = () => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { cartCount } = useCart();
  const { isAuthenticated, user, openAuthModal } = useAuth();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Don't render on admin routes
  if (pathname && pathname.startsWith('/admin')) {
    return null;
  }

  const displayCount = mounted ? cartCount : 0;
  const tabQuery = searchParams.get('tab');
  
  const role = normalizeRole(user?.role);
  const isStaff = role === 'admin' || role === 'superadmin' || role === 'partner';
  const staffDest = getDashboardPath(user?.role);
  const staffLabel = role === 'partner' ? 'Portal' : 'Admin';

  const navItems: NavItem[] = isAuthenticated ? [
    { label: 'Home', href: '/', icon: Home, isActive: () => pathname === '/' },
    { label: 'Cart', href: '/cart', icon: ShoppingCart, isActive: () => pathname === '/cart', count: displayCount },
    ...(isStaff ? [
      { label: staffLabel, href: staffDest, icon: ShieldCheck, isActive: () => false },
      { label: 'Profile', href: '/dashboard?tab=profile', icon: User, isActive: () => pathname === '/dashboard' && tabQuery === 'profile' },
    ] : [
      { label: 'Orders', href: '/dashboard?tab=orders', icon: Package, isActive: () => pathname === '/dashboard' && (tabQuery === 'orders' || !tabQuery) },
      { label: 'Profile', href: '/dashboard?tab=profile', icon: User, isActive: () => pathname === '/dashboard' && tabQuery === 'profile' },
    ]),
  ] : [
    { label: 'Home', href: '/', icon: Home, isActive: () => pathname === '/' },
    { label: 'Cart', href: '/cart', icon: ShoppingCart, isActive: () => pathname === '/cart', count: displayCount },
    { label: 'Sign In', action: () => openAuthModal('signin'), icon: User, isActive: () => false },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-200/90 shadow-lg px-2 py-2">
      <div className={`grid ${isAuthenticated ? 'grid-cols-4' : 'grid-cols-3'} items-center`}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = item.isActive();
          const content = (
            <>
              <div className="relative">
                <Icon className={`w-5 h-5 ${active ? 'stroke-[2.5px]' : 'stroke-[1.75px]'}`} />
                {Boolean((item as any).count && (item as any).count > 0) && (
                  <span className="absolute -top-1.5 -right-2 bg-[#06392f] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center ring-2 ring-white">
                    {(item as any).count}
                  </span>
                )}
              </div>
              <span className="text-[10px] tracking-tight">{item.label}</span>
            </>
          );

          if (item.action) {
            return (
              <button
                key={item.label}
                onClick={item.action}
                className={`flex flex-col items-center justify-center gap-1 py-1 transition-colors ${
                  active ? 'text-[#06392f] font-semibold' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {content}
              </button>
            );
          }

          return (
            <Link
              key={item.label}
              href={item.href!}
              className={`flex flex-col items-center justify-center gap-1 py-1 transition-colors ${
                active ? 'text-[#06392f] font-semibold' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {content}
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export const MobileBottomNav: React.FC = () => {
  return (
    <Suspense fallback={null}>
      <MobileBottomNavContent />
    </Suspense>
  );
};
