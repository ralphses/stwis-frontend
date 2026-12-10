'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Order } from '@/types';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminSignOutModal } from '@/components/admin/AdminSignOutModal';
import { OrderDetailsModal } from '@/components/admin/OrderDetailsModal';
import { CreateOrderModal } from '@/components/admin/CreateOrderModal';
import { OrdersKpiCards } from '@/components/admin/OrdersKpiCards';
import { OrdersMobileList } from '@/components/admin/OrdersMobileList';
import { OrdersTable } from '@/components/admin/OrdersTable';
import { AdminPagination } from '@/components/admin/AdminPagination';
import { 
  ShoppingCart, 
  Search, 
  RefreshCw, 
  Menu, 
  LogOut,
  X,
  Plus
} from 'lucide-react';
import Link from 'next/link';
import { isAdminRole, canAccessAdminPage } from '@/lib/auth';

const ITEMS_PER_PAGE = 20;

export default function AdminOrdersPage() {
  const router = useRouter();
  const { user, logout, isAuthenticated } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showSignOutModal, setShowSignOutModal] = useState(false);

  // Orders State
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [currentPage, setCurrentPage] = useState(1);
  
  // Selected Order for Details View
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showCreateOrderModal, setShowCreateOrderModal] = useState(false);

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
      } else if (!canAccessAdminPage(user, '/admin/orders')) {
        router.push('/admin/dashboard?error=restricted');
      }
    }
  }, [isAuthenticated, user, router, mounted]);

  // Fetch Orders from API
  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await api.getOrders();
      if (res.success && res.data && Array.isArray((res.data as any).orders)) {
        setOrders((res.data as any).orders);
      } else {
        setOrders([]);
      }
    } catch (err) {
      console.warn('Failed to fetch orders from backend:', err);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (mounted && isAuthenticated) {
      fetchOrders();
    }
  }, [mounted, isAuthenticated]);

  const handleSignOutConfirm = () => {
    logout();
    router.push('/admin/login');
  };

  // Status Change Handler
  const handleStatusChange = async (orderId: number, newStatus: string, paymentStatus?: string) => {
    // 1. Optimistic update in UI
    setOrders((prev) => 
      prev.map((o) => (o.id === orderId ? { ...o, order_status: newStatus, ...(paymentStatus ? { payment_status: paymentStatus } : {}) } : o))
    );
    if (selectedOrder && selectedOrder.id === orderId) {
      setSelectedOrder((prev) => (prev ? { ...prev, order_status: newStatus, ...(paymentStatus ? { payment_status: paymentStatus } : {}) } : null));
    }

    // 2. Persist to API
    try {
      const order = orders.find((o) => o.id === orderId);
      const idOrRef = order?.reference || orderId;
      const res = await api.updateAdminOrderStatus(idOrRef, newStatus, paymentStatus);
      if (!res.success) {
        console.error('Failed to update order status on server:', res.message);
        fetchOrders();
      }
    } catch (err) {
      console.error('Error updating order status:', err);
      fetchOrders();
    }
  };

  // Filtered Orders
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      // Status match
      const normalizedFilter = statusFilter.replaceAll(' ', '_').toUpperCase().replace('CANCELLED', 'CANCELED');
      if (statusFilter !== 'All' && order.order_status?.toUpperCase() !== normalizedFilter) {
        return false;
      }

      // Search match
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const num = (order.order_no || order.reference || '').toLowerCase();
        const custName = (order.user?.name || order.shipping?.first_name || '').toLowerCase();
        const custEmail = (order.user?.email || order.shipping?.email || '').toLowerCase();
        const custPhone = (order.user?.phone || order.shipping?.phone || '').toLowerCase();
        
        return num.includes(q) || custName.includes(q) || custEmail.includes(q) || custPhone.includes(q);
      }

      return true;
    });
  }, [orders, statusFilter, searchQuery]);

  // Reset page when search or status filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter]);

  // Paginated 20 orders per table page
  const paginatedOrders = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredOrders.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredOrders, currentPage]);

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
              <ShoppingCart className="w-5 h-5 text-[#06392f] hidden sm:block" />
              <h1 className="font-bold text-slate-800 text-base sm:text-lg">Orders Hub</h1>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-6">
            <button
              onClick={() => setShowCreateOrderModal(true)}
              className="flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#06392f] hover:bg-[#042820] shadow-sm transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Order for Customer</span>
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

        {/* Content Scroll Viewport */}
        <div className="p-3 sm:p-6 lg:p-8 flex-1 overflow-y-auto space-y-4 sm:space-y-6">
          {/* Top KPI Cards (Responsive & Mobile Compact) */}
          <OrdersKpiCards orders={orders} />

          {/* Table & List Container Card */}
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden flex flex-col p-3 sm:p-6">
            {/* Toolbar: Search & Refresh */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4">
              {/* Search Bar */}
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="Search order #, customer, phone..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-xs sm:text-sm rounded-xl pl-9 pr-8 py-2.5 outline-none focus:border-[#06392f] focus:bg-white transition"
                />
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Actions: Create Order & Refresh */}
              <div className="flex items-center gap-2 self-end sm:self-auto">
                <button
                  onClick={() => setShowCreateOrderModal(true)}
                  className="sm:hidden inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-white bg-[#06392f] hover:bg-[#042820] rounded-xl transition cursor-pointer shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Order</span>
                </button>

                <button
                  onClick={fetchOrders}
                  disabled={loading}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200/80 rounded-xl transition cursor-pointer"
                  title="Refresh orders list"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                  <span className="hidden sm:inline">Refresh</span>
                </button>
              </div>
            </div>

            {/* Status Filter Tabs (Touch-friendly horizontal scroll) */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-3 mb-2 no-scrollbar">
              {(['All', 'Pending', 'Processing', 'Ready for Dispatch', 'Assigned', 'Out for Delivery', 'Delivered', 'Delivery Failed', 'Cancelled'] as const).map((tab) => {
                const isActive = statusFilter === tab;
                const normalizedTab = tab.replaceAll(' ', '_').toUpperCase().replace('CANCELLED', 'CANCELED');
                const count = tab === 'All' ? orders.length : orders.filter((o) => o.order_status?.toUpperCase() === normalizedTab).length;

                return (
                  <button
                    key={tab}
                    onClick={() => setStatusFilter(tab)}
                    className={`px-3.5 py-1.5 sm:py-2 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer flex items-center gap-1.5 shrink-0 ${
                      isActive
                        ? 'bg-[#06392f] text-white shadow-2xs font-bold'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
                    }`}
                  >
                    <span>{tab}</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                      isActive ? 'bg-emerald-800 text-emerald-100' : 'bg-slate-200 text-slate-700'
                    }`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Accessible Mobile Card List View (Phones & Small Tablets) */}
            <OrdersMobileList
              orders={paginatedOrders}
              onSelectOrder={setSelectedOrder}
              onStatusChange={handleStatusChange}
            />

            {/* Desktop / Tablet Table View */}
            <OrdersTable
              orders={paginatedOrders}
              onSelectOrder={setSelectedOrder}
              onStatusChange={handleStatusChange}
            />

            {/* Table Pagination (20 items per page) */}
            <AdminPagination
              currentPage={currentPage}
              totalItems={filteredOrders.length}
              itemsPerPage={ITEMS_PER_PAGE}
              onPageChange={setCurrentPage}
              itemLabel="orders"
            />
          </div>
        </div>
      </main>

      {/* Order Details Invoice Modal */}
      <OrderDetailsModal
        order={selectedOrder}
        isOpen={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        onStatusChange={handleStatusChange}
      />

      {/* Sign Out Confirmation Modal */}
      <AdminSignOutModal
        isOpen={showSignOutModal}
        onClose={() => setShowSignOutModal(false)}
        onConfirm={handleSignOutConfirm}
      />

      {/* Create Order on Behalf of Customer Modal */}
      <CreateOrderModal
        isOpen={showCreateOrderModal}
        onClose={() => setShowCreateOrderModal(false)}
        onOrderCreated={fetchOrders}
      />
    </div>
  );
}
