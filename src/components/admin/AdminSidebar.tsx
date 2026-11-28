'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  Users, 
  Settings, 
  X,
  ExternalLink,
  Receipt,
  Star
} from 'lucide-react';
import { User } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { canAccessAdminPage, isSuperAdmin } from '@/lib/auth';

interface AdminSidebarProps {
  user?: User;
  isOpen: boolean;
  onClose: () => void;
  onSignOutClick?: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  user,
  isOpen,
  onClose,
}) => {
  const pathname = usePathname();
  const { user: authUser } = useAuth();
  const currentUser = user || authUser;
  const isSuper = isSuperAdmin(currentUser?.role);

  const allNavLinks: { label: string; href: string; icon: any; badge?: string }[] = [
    { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Orders', href: '/admin/orders', icon: ShoppingCart },
    { label: 'Transactions', href: '/admin/transactions', icon: Receipt },
    { label: 'Products', href: '/admin/products', icon: Package },
    { label: 'Reviews', href: '/admin/reviews', icon: Star },
    { label: 'Users', href: '/admin/users', icon: Users },
    { label: 'Settings', href: '/admin/settings', icon: Settings },
  ];

  // Super Admin can access all pages. Admin can only access permitted pages.
  const navLinks = allNavLinks.filter((item) => canAccessAdminPage(currentUser, item.href));

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-40 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50 w-64 bg-[#06392f] text-white flex flex-col
          transition-transform duration-300 ease-in-out
          md:relative md:translate-x-0
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* Brand & Mobile Close */}
        <div className="p-6 border-b border-emerald-800/30 flex justify-between items-center">
          <div className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="Stwis Logo" className="h-7 w-auto brightness-200" />
            <div className="flex flex-col">
              <span className="text-xs font-bold tracking-wider text-emerald-100 uppercase">Admin Portal</span>
              <span className={`text-[10px] font-semibold tracking-wider uppercase px-1.5 py-0.5 rounded-md inline-block w-fit mt-0.5 ${
                isSuper 
                  ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30' 
                  : 'bg-emerald-800/60 text-emerald-300 border border-emerald-700/40'
              }`}>
                {isSuper ? '★ Super Admin' : 'Admin'}
              </span>
            </div>
          </div>
          <button 
            className="md:hidden text-emerald-100 hover:text-white p-1 rounded-lg hover:bg-emerald-800/30 transition cursor-pointer"
            onClick={onClose}
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* View Store Quick Link on Sidebar */}
        <div className="px-4 pt-4">
          <Link
            href="/"
            className="flex items-center justify-between text-xs text-emerald-200/80 hover:text-white bg-emerald-900/30 hover:bg-emerald-800/40 px-3.5 py-2 rounded-xl transition border border-emerald-700/30 group"
          >
            <span className="font-medium">Go to Storefront</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-70 group-hover:opacity-100" />
          </Link>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            const isClickable = item.href !== '#';

            if (!isClickable) {
              return (
                <div
                  key={item.label}
                  className="flex items-center justify-between text-emerald-100/50 px-4 py-2.5 rounded-xl text-sm font-medium cursor-not-allowed"
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-5 h-5 opacity-60" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="text-[10px] bg-emerald-950/60 text-emerald-400 border border-emerald-800/40 px-2 py-0.5 rounded-full font-semibold">
                      {item.badge}
                    </span>
                  )}
                </div>
              );
            }

            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => onClose()}
                className={`flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? 'bg-emerald-700/50 text-white font-semibold shadow-xs'
                    : 'text-emerald-100/70 hover:bg-emerald-800/30 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-5 h-5 ${isActive ? 'text-emerald-300' : 'opacity-80'}`} />
                  <span>{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
};
