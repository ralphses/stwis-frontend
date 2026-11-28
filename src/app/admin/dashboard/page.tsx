'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Product, Order, User } from '@/types';
import { 
  LogOut, 
  Package, 
  Users, 
  ShoppingCart, 
  DollarSign,
  Menu,
  ArrowRight,
  CheckCircle2,
  Clock,
  Truck,
  AlertCircle,
  Plus,
  Handshake,
  ShieldCheck
} from 'lucide-react';
import Link from 'next/link';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminSignOutModal } from '@/components/admin/AdminSignOutModal';
import { isAdminRole, isSuperAdmin } from '@/lib/auth';

export default function AdminDashboardPage() {
  const router = useRouter();
  const { user, logout, isAuthenticated } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // Dynamic Dashboard Data State
  const [productsCount, setProductsCount] = useState(0);
  const [usersCount, setUsersCount] = useState(0);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      if (!isAuthenticated || !user) {
        router.push('/admin/login');
      } else if (!isAdminRole(user.role)) {
        router.push('/admin/login?error=denied');
      }
    }
  }, [isAuthenticated, user, router, mounted]);

  useEffect(() => {
    if (mounted && isAuthenticated && user && isAdminRole(user.role)) {
      const fetchDashboardData = async () => {
        setLoading(true);
        try {
          const [productsRes, usersRes, ordersRes] = await Promise.allSettled([
            api.getAdminProducts(),
            api.getAdminUsers(),
            api.getOrders(),
          ]);

          if (productsRes.status === 'fulfilled' && productsRes.value.success && productsRes.value.data) {
            setProductsCount(productsRes.value.data.total || (productsRes.value.data.products?.length || 0));
          } else {
            // Check storage if any created locally
            if (typeof window !== 'undefined') {
              const cached = localStorage.getItem('stwis_admin_products');
              if (cached) {
                try {
                  const parsed = JSON.parse(cached);
                  if (Array.isArray(parsed)) setProductsCount(parsed.length);
                } catch {}
              }
            }
          }

          if (usersRes.status === 'fulfilled' && usersRes.value.success && usersRes.value.data) {
            setUsersCount(usersRes.value.data.users?.length || 0);
          }

          if (ordersRes.status === 'fulfilled' && ordersRes.value.success && ordersRes.value.data) {
            const fetchedOrders = (ordersRes.value.data as any).orders || [];
            setOrders(Array.isArray(fetchedOrders) ? fetchedOrders : []);
          } else {
            // Check cached admin orders
            if (typeof window !== 'undefined') {
              const cached = localStorage.getItem('stwis_admin_orders');
              if (cached) {
                try {
                  const parsed = JSON.parse(cached);
                  if (Array.isArray(parsed)) setOrders(parsed);
                } catch {}
              }
            }
          }
        } catch (err) {
          console.error('Failed to load admin dashboard stats:', err);
        } finally {
          setLoading(false);
        }
      };

      fetchDashboardData();
    }
  }, [mounted, isAuthenticated, user]);

  if (!mounted || !user || !isAdminRole(user.role)) return null;

  const handleLogout = () => {
    logout();
    router.push('/admin/login');
  };

  const paidOrders = orders.filter((o: any) => (o.payment_status || '').toLowerCase() === 'paid');
  const totalRevenue = paidOrders.reduce((sum, o: any) => sum + (Number(o.total_price ?? o.total ?? 0)), 0);
  const activeOrders = paidOrders.filter((o: any) => {
    const s = (o.order_status || o.status || '').toLowerCase();
    return s !== 'delivered' && s !== 'cancelled';
  }).length;
  const recentOrders = paidOrders.slice(0, 5);

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar Navigation */}
      <AdminSidebar
        user={user}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onSignOutClick={() => setShowLogoutModal(true)}
      />

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-4 sm:px-8 shrink-0">
          <div className="flex items-center gap-4">
            <button 
              className="md:hidden text-slate-500 hover:text-slate-800"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="font-bold text-slate-800 text-lg hidden sm:block">Overview</h1>
          </div>
          
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="font-bold text-slate-800 text-xs">{user.name}</p>
                <p className="text-slate-500 text-[10px] capitalize">{(user.role || '').replace('_', ' ')}</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-sm">
                {user.name?.charAt(0)}
              </div>
              <button 
                onClick={() => setShowLogoutModal(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200/80 transition shadow-2xs cursor-pointer group"
                title="Sign out of Admin Dashboard"
                aria-label="Sign out of Admin Dashboard"
              >
                <LogOut className="w-3.5 h-3.5 text-rose-600 group-hover:text-rose-700 transition" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </header>

        <div className="p-4 sm:p-8 flex-1 overflow-y-auto bg-slate-50">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="text-slate-500 text-xs font-semibold mb-1">Total Revenue</p>
                  <h3 className="text-2xl font-bold text-slate-900">
                    ₦{totalRevenue.toLocaleString()}
                  </h3>
                </div>
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                  <DollarSign className="w-5 h-5" />
                </div>
              </div>
              <p className="text-[10px] text-emerald-600 font-semibold">Live order revenue</p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="text-slate-500 text-xs font-semibold mb-1">Active Orders</p>
                  <h3 className="text-2xl font-bold text-slate-900">{activeOrders}</h3>
                </div>
                <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                  <ShoppingCart className="w-5 h-5" />
                </div>
              </div>
              <p className="text-[10px] text-slate-400 font-semibold">{activeOrders} pending fulfillment</p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="text-slate-500 text-xs font-semibold mb-1">Total Products</p>
                  <h3 className="text-2xl font-bold text-slate-900">{productsCount}</h3>
                </div>
                <div className="p-2 bg-amber-50 text-amber-600 rounded-xl">
                  <Package className="w-5 h-5" />
                </div>
              </div>
              <p className="text-[10px] text-slate-400 font-semibold">Active catalog inventory</p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="text-slate-500 text-xs font-semibold mb-1">Registered Users</p>
                  <h3 className="text-2xl font-bold text-slate-900">{usersCount}</h3>
                </div>
                <div className="p-2 bg-purple-50 text-purple-600 rounded-xl">
                  <Users className="w-5 h-5" />
                </div>
              </div>
              <p className="text-[10px] text-slate-400 font-semibold">System user accounts</p>
            </div>
          </div>

          {/* Recent Orders Overview Card */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden flex flex-col">
            <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Recent Orders</h3>
                <p className="text-xs text-slate-400 mt-0.5">Quick snapshot of newly placed customer orders</p>
              </div>
              <Link
                href="/admin/orders"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#06392f] hover:text-emerald-700 bg-emerald-50 hover:bg-emerald-100/70 px-3.5 py-1.5 rounded-xl transition cursor-pointer"
              >
                <span>View All Orders</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {loading ? (
              <div className="p-8 text-center text-xs text-slate-400">Loading recent orders...</div>
            ) : recentOrders.length === 0 ? (
              <div className="p-12 text-center text-slate-400 space-y-2">
                <ShoppingCart className="w-8 h-8 mx-auto text-slate-300" />
                <p className="text-xs font-medium text-slate-600">No customer orders placed yet</p>
                <p className="text-[11px] text-slate-400">Orders placed by customers will automatically appear here.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 text-xs">
                {recentOrders.map((order: any) => {
                  const status = (order.order_status || order.status || 'pending').toLowerCase();
                  const orderTotal = Number(order.total_price ?? order.total ?? 0);
                  const itemCount = order.order_products?.length ?? order.items?.length ?? 1;
                  return (
                    <div key={order.reference || order.id} className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-slate-50 transition">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 font-bold shrink-0">
                          {order.order_no?.substring(0, 1) || 'O'}
                        </div>
                        <div>
                          <span className="font-bold text-slate-900 block">{order.order_no || order.reference}</span>
                          <span className="text-[11px] text-slate-500">
                            {itemCount} item(s) • {order.created_at ? new Date(order.created_at).toLocaleDateString() : 'Recent'}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-slate-900 block">₦{orderTotal.toLocaleString()}</span>
                        <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          status === 'delivered' ? 'text-emerald-700 bg-emerald-50' :
                          status === 'processing' ? 'text-sky-700 bg-sky-50' :
                          'text-amber-700 bg-amber-50'
                        }`}>
                          {status === 'delivered' ? <CheckCircle2 className="w-3 h-3" /> :
                           status === 'processing' ? <Truck className="w-3 h-3" /> :
                           <Clock className="w-3 h-3" />}
                          <span className="capitalize">{status}</span>
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="p-3 bg-slate-50/60 border-t border-slate-100 text-center">
              <Link
                href="/admin/orders"
                className="text-xs font-semibold text-[#06392f] hover:underline"
              >
                Manage all customer orders in the Orders Hub &rarr;
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* Reusable Sign Out Confirmation Modal */}
      <AdminSignOutModal
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        onConfirm={handleLogout}
      />
    </div>
  );
}
