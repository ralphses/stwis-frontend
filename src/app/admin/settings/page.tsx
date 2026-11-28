'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminSignOutModal } from '@/components/admin/AdminSignOutModal';
import { ProfileSettingsTab } from '@/components/admin/settings/ProfileSettingsTab';
import { SecuritySettingsTab } from '@/components/admin/settings/SecuritySettingsTab';
import { StorefrontSettingsTab } from '@/components/admin/settings/StorefrontSettingsTab';
import { NotificationSettingsTab } from '@/components/admin/settings/NotificationSettingsTab';
import { CategoriesSettingsTab } from '@/components/admin/settings/CategoriesSettingsTab';
import { CouponsSettingsTab } from '@/components/admin/settings/CouponsSettingsTab';
import { 
  Settings, 
  User, 
  Lock, 
  Store, 
  Bell, 
  Menu, 
  LogOut, 
  CheckCircle2,
  FolderTree,
  Ticket
} from 'lucide-react';
import Link from 'next/link';
import { isAdminRole, canAccessAdminPage, isSuperAdmin } from '@/lib/auth';

type SettingsTab = 'profile' | 'security' | 'categories' | 'coupons' | 'storefront' | 'notifications';

export default function AdminSettingsPage() {
  const router = useRouter();
  const { user, logout, isAuthenticated } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showSignOutModal, setShowSignOutModal] = useState(false);
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  const [notification, setNotification] = useState<string | null>(null);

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
      } else if (!canAccessAdminPage(user, '/admin/settings')) {
        router.push('/admin/dashboard?error=restricted');
      }
    }
  }, [isAuthenticated, user, router, mounted]);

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

  if (!mounted || !user || !isAdminRole(user.role)) return null;

  const isSuper = isSuperAdmin(user.role);

  const TABS = [
    { id: 'profile' as const, label: 'Profile & Identity', icon: User },
    { id: 'security' as const, label: 'Security & Password', icon: Lock },
    ...(isSuper ? [
      { id: 'categories' as const, label: 'Categories & Subcategories', icon: FolderTree },
      { id: 'coupons' as const, label: 'Coupons & Promo Codes', icon: Ticket },
    ] : []),
    { id: 'storefront' as const, label: 'Storefront & Delivery', icon: Store },
    { id: 'notifications' as const, label: 'Notifications & Alerts', icon: Bell },
  ];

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
              <Settings className="w-5 h-5 text-[#06392f] hidden sm:block" />
              <h1 className="font-bold text-slate-800 text-base sm:text-lg">System Settings</h1>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-6">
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

        {/* Content Scroll Viewport */}
        <div className="p-3 sm:p-6 lg:p-8 flex-1 overflow-y-auto space-y-4 sm:space-y-6">
          {/* Settings Tabs (Mobile horizontal scroll + Desktop pills) */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition cursor-pointer shrink-0 border ${
                    isActive
                      ? 'bg-[#06392f] text-white border-[#06392f] shadow-2xs'
                      : 'bg-white text-slate-600 hover:text-slate-900 border-slate-200/90 hover:bg-slate-50'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-300' : 'text-slate-400'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Active Tab View */}
          {activeTab === 'profile' && (
            <ProfileSettingsTab
              user={user}
              onUpdateSuccess={(updated) => {
                // Update local storage user
                if (typeof window !== 'undefined') {
                  localStorage.setItem('stwis_user', JSON.stringify(updated));
                }
              }}
              showToast={showToast}
            />
          )}

          {activeTab === 'security' && (
            <SecuritySettingsTab
              showToast={showToast}
              onSignOutAll={() => setShowSignOutModal(true)}
            />
          )}

          {activeTab === 'categories' && isSuper && (
            <CategoriesSettingsTab showToast={showToast} />
          )}

          {activeTab === 'coupons' && isSuper && (
            <CouponsSettingsTab showToast={showToast} />
          )}

          {activeTab === 'storefront' && (
            <StorefrontSettingsTab showToast={showToast} />
          )}

          {activeTab === 'notifications' && (
            <NotificationSettingsTab showToast={showToast} />
          )}
        </div>
      </main>

      {/* Sign Out Confirmation Modal */}
      <AdminSignOutModal
        isOpen={showSignOutModal}
        onClose={() => setShowSignOutModal(false)}
        onConfirm={handleSignOutConfirm}
      />
    </div>
  );
}
