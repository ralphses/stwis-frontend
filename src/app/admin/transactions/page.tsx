'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Transaction } from '@/types';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminSignOutModal } from '@/components/admin/AdminSignOutModal';
import { TransactionsKpiCards } from '@/components/admin/TransactionsKpiCards';
import { TransactionsTable } from '@/components/admin/TransactionsTable';
import { TransactionDetailsModal } from '@/components/admin/TransactionDetailsModal';
import { AdminPagination } from '@/components/admin/AdminPagination';
import { 
  Receipt, 
  Search, 
  RefreshCw, 
  Menu, 
  LogOut, 
  Filter, 
  CreditCard 
} from 'lucide-react';
import { isAdminRole, canAccessAdminPage } from '@/lib/auth';

const ITEMS_PER_PAGE = 15;

export default function AdminTransactionsPage() {
  const router = useRouter();
  const { user, logout, isAuthenticated } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showSignOutModal, setShowSignOutModal] = useState(false);

  // Data State
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Paid' | 'Pending' | 'Failed'>('All');
  const [methodFilter, setMethodFilter] = useState<string>('All');
  const [currentPage, setCurrentPage] = useState(1);

  // Selected Transaction for Details Modal
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);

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
      } else if (!canAccessAdminPage(user, '/admin/transactions')) {
        router.push('/admin/dashboard?error=restricted');
      }
    }
  }, [isAuthenticated, user, router, mounted]);

  // Fetch Transactions
  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const res = await api.getAdminTransactions({
        search: searchQuery,
        status: statusFilter,
        payment_method: methodFilter,
      });
      if (res.success && res.data && Array.isArray(res.data.transactions)) {
        setTransactions(res.data.transactions);
      } else {
        setTransactions([]);
      }
    } catch (err) {
      console.warn('Failed to load transactions:', err);
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (mounted && isAuthenticated) {
      fetchTransactions();
    }
  }, [mounted, isAuthenticated, statusFilter, methodFilter]);

  const handleSignOutConfirm = () => {
    logout();
    router.push('/admin/login');
  };

  // Filtered list based on search query in local state
  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      // Status filter
      if (statusFilter !== 'All') {
        if (tx.status.toUpperCase() !== statusFilter.toUpperCase()) return false;
      }

      // Method filter
      if (methodFilter !== 'All') {
        if (tx.payment_method?.toLowerCase() !== methodFilter.toLowerCase()) return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesRef = tx.reference?.toLowerCase().includes(q);
        const matchesOrder = tx.order_no?.toLowerCase().includes(q) || tx.order_reference?.toLowerCase().includes(q);
        const matchesName = tx.customer_name?.toLowerCase().includes(q);
        const matchesEmail = tx.customer_email?.toLowerCase().includes(q);
        const matchesGateway = tx.gateway_reference?.toLowerCase().includes(q);

        return matchesRef || matchesOrder || matchesName || matchesEmail || matchesGateway;
      }

      return true;
    });
  }, [transactions, statusFilter, methodFilter, searchQuery]);

  // Pagination calculation
  const paginatedTransactions = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredTransactions.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredTransactions, currentPage]);

  if (!mounted || !isAuthenticated || !isAdminRole(user?.role)) {
    return null;
  }

  return (
    <div className="flex h-screen bg-[#f8fafc] text-slate-800 antialiased overflow-hidden">
      {/* Admin Sidebar */}
      <AdminSidebar
        user={user!}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onSignOutClick={() => setShowSignOutModal(true)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="md:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#06392f] flex items-center justify-center font-bold">
                <Receipt className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight leading-tight">
                  Transactions & Settlements
                </h1>
                <p className="text-[11px] text-slate-400 font-medium">
                  Track customer payments, gateway charges, and clearance status
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchTransactions()}
              disabled={loading}
              className="p-2 sm:px-3 sm:py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200/80 transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              title="Refresh Transactions"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              onClick={() => setShowSignOutModal(true)}
              className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Content Container */}
        <main className="p-4 sm:p-8 space-y-6 max-w-7xl w-full mx-auto">
          {/* KPI Summary Cards */}
          <TransactionsKpiCards transactions={transactions} />

          {/* Search & Filters Bar */}
          <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/90 shadow-2xs space-y-4">
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
              {/* Search Bar */}
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search by Tx ID, Order #, customer name, email..."
                  className="w-full bg-slate-50/80 border border-slate-200/80 rounded-2xl pl-10 pr-4 py-2 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
                />
              </div>

              {/* Payment Method Selector */}
              <div className="flex items-center gap-2 shrink-0">
                <Filter className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
                <select
                  value={methodFilter}
                  onChange={(e) => {
                    setMethodFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:border-[#06392f] cursor-pointer"
                >
                  <option value="All">All Payment Methods</option>
                  <option value="Online Card">Online Card</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="On Delivery">On Delivery</option>
                </select>
              </div>
            </div>

            {/* Status Filter Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs font-semibold">
              {(['All', 'Paid', 'Pending', 'Failed'] as const).map((tab) => {
                const isActive = statusFilter === tab;
                const count = tab === 'All' 
                  ? transactions.length 
                  : transactions.filter((t) => t.status.toUpperCase() === tab.toUpperCase()).length;

                return (
                  <button
                    key={tab}
                    onClick={() => {
                      setStatusFilter(tab);
                      setCurrentPage(1);
                    }}
                    className={`px-3.5 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-[#06392f] text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                    }`}
                  >
                    <span>{tab}</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                    }`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Transactions Table & Cards */}
          {loading ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-2xs">
              <RefreshCw className="w-8 h-8 text-emerald-800 animate-spin mx-auto mb-3" />
              <p className="text-xs text-slate-500 font-medium">Loading transactions...</p>
            </div>
          ) : (
            <>
              <TransactionsTable
                transactions={paginatedTransactions}
                onSelectTransaction={(tx) => setSelectedTransaction(tx)}
              />

              {/* Pagination */}
              {filteredTransactions.length > ITEMS_PER_PAGE && (
                <div className="mt-4">
                  <AdminPagination
                    currentPage={currentPage}
                    totalItems={filteredTransactions.length}
                    itemsPerPage={ITEMS_PER_PAGE}
                    onPageChange={(page) => setCurrentPage(page)}
                    itemLabel="transactions"
                  />
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Transaction Details Modal */}
      <TransactionDetailsModal
        isOpen={Boolean(selectedTransaction)}
        transaction={selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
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
