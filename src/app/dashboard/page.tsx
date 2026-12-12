'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import { User, Order } from '@/types';
import { normalizeRole } from '@/lib/auth';
import { 
  User as UserIcon, 
  LogOut, 
  ArrowRight, 
  ShieldCheck, 
  MapPin, 
  RefreshCcw, 
  Headset, 
  Save, 
  AlertCircle, 
  Eye, 
  EyeOff, 
  KeyRound, 
  Phone, 
  Mail,
  Package,
  CheckCircle2,
  Clock,
  Truck,
  CreditCard,
  Calendar,
  Star
} from 'lucide-react';
import { Suspense } from 'react';
import { SupportContact } from '@/components/support/SupportContact';
import { WriteReviewModal } from '@/components/product/WriteReviewModal';

const PROMPTED_DELIVERY_REVIEWS_KEY = 'stwis_prompted_delivery_reviews';

function getPromptedDeliveryReviews(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(PROMPTED_DELIVERY_REVIEWS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function markDeliveryReviewPrompted(orderReference: string): void {
  if (typeof window === 'undefined' || !orderReference) return;
  try {
    const current = getPromptedDeliveryReviews();
    if (!current.includes(orderReference)) {
      localStorage.setItem(PROMPTED_DELIVERY_REVIEWS_KEY, JSON.stringify([...current, orderReference]));
    }
  } catch {
    // ignore
  }
}

function DashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabQuery = searchParams.get('tab') as 'profile' | 'orders' | 'returns' | null;
  
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'profile' | 'orders' | 'returns'>(tabQuery || 'orders');

  useEffect(() => {
    if (tabQuery && ['profile', 'orders', 'returns'].includes(tabQuery)) {
      setActiveTab(tabQuery as 'profile' | 'orders' | 'returns');
    }
  }, [tabQuery]);

  // Profile form state
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileMessage, setProfileMessage] = useState({ type: '', text: '' });

  // Password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState({ type: '', text: '' });

  // Orders state
  const [customerOrders, setCustomerOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [deliveryOtps, setDeliveryOtps] = useState<Record<string, string>>({});
  const [reviewTarget, setReviewTarget] = useState<{
    orderReference: string;
    productName: string;
    productReference?: string;
    productImage?: string;
    category?: string;
  } | null>(null);

  useEffect(() => {
    if (activeTab === 'orders') {
      const fetchOrders = async () => {
        setOrdersLoading(true);
        try {
          const res = await api.getOrders();
          if (res.success && res.data) {
            if (Array.isArray((res.data as any).orders)) {
              setCustomerOrders((res.data as any).orders);
            } else if (Array.isArray(res.data)) {
              setCustomerOrders(res.data as any);
            }
          }
        } catch {
          // ignore
        } finally {
          setOrdersLoading(false);
        }
      };
      fetchOrders();
    }
  }, [activeTab]);

  // Automatically prompt for a review once an order is delivered
  useEffect(() => {
    if (customerOrders.length === 0 || reviewTarget) return;

    const prompted = getPromptedDeliveryReviews();
    const deliveredOrder = customerOrders.find((order) => {
      const isDelivered =
        order.order_status?.toLowerCase() === 'delivered' ||
        order.delivery_status?.toUpperCase() === 'DELIVERED';
      return isDelivered && order.reference && !prompted.includes(order.reference);
    });

    if (!deliveredOrder) return;

    const orderItems = deliveredOrder.orderProducts || deliveredOrder.order_products || [];
    const firstItem = orderItems[0];
    if (!firstItem) return;

    setReviewTarget({
      orderReference: deliveredOrder.reference,
      productName: firstItem.product?.title || `Order ${deliveredOrder.order_no || deliveredOrder.reference}`,
      productReference: firstItem.product?.reference,
      productImage: firstItem.product?.main_image_url || '/images/prod_iphone_14_pro.jpg',
      category: firstItem.product?.category?.name,
    });
  }, [customerOrders, reviewTarget]);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await api.getUser();
        if (res.success && res.data?.user) {
          setUser(res.data.user);
          setName(res.data.user.name || '');
          setPhone(res.data.user.phone || '');
        }
      } catch {
        // guest
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  // Automatic role-based redirection: admins & partners must see their dedicated portals
  useEffect(() => {
    if (user) {
      const canonical = normalizeRole(user.role);
      if (canonical === 'superadmin' || canonical === 'admin') {
        router.replace('/admin/dashboard');
      } else if (canonical === 'partner') {
        router.replace('/partner/dashboard');
      }
    }
  }, [user, router]);

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      // ignore
    }
    setUser(null);
    router.push('/login');
  };

  const handleGenerateDeliveryOtp = async (reference: string) => {
    const res = await api.generateDeliveryOtp(reference);
    if (res.success && res.data?.otp) {
      setDeliveryOtps((prev) => ({ ...prev, [reference]: res.data.otp }));
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileLoading(true);
    setProfileMessage({ type: '', text: '' });
    try {
      const res = await api.updateProfile({ name, phone });
      if (res.success && res.data?.user) {
        setUser(res.data.user);
        setProfileMessage({ type: 'success', text: 'Profile updated successfully.' });
      } else {
        setProfileMessage({ type: 'error', text: res.message || 'Failed to update profile.' });
      }
    } catch {
      setProfileMessage({ type: 'error', text: 'An error occurred.' });
    } finally {
      setProfileLoading(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setPasswordMessage({ type: 'error', text: 'Passwords do not match.' });
      return;
    }
    setPasswordLoading(true);
    setPasswordMessage({ type: '', text: '' });
    try {
      const res = await api.updatePassword({ 
        current_password: currentPassword, 
        password: newPassword, 
        password_confirmation: confirmPassword 
      });
      if (res.success) {
        setPasswordMessage({ type: 'success', text: 'Password changed successfully.' });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setPasswordMessage({ type: 'error', text: res.message || 'Failed to change password.' });
      }
    } catch {
      setPasswordMessage({ type: 'error', text: 'An error occurred.' });
    } finally {
      setPasswordLoading(false);
    }
  };

  if (loading) {
    return <div className="p-16 text-center text-sm text-slate-500">Loading dashboard...</div>;
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-16 h-16 bg-[#06392f]/10 text-[#06392f] rounded-3xl mx-auto flex items-center justify-center">
          <UserIcon className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Account Access Required</h2>
        <p className="text-slate-500 text-xs">
          Please sign in to view your orders, account settings, and track deliveries.
        </p>
        <div className="pt-2 flex justify-center gap-3">
          <Link
            href="/login"
            className="bg-[#06392f] hover:bg-[#03241e] text-white font-semibold px-5 py-2.5 rounded-xl text-xs transition"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-5 py-2.5 rounded-xl text-xs transition"
          >
            Register
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <SupportContact />


      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveTab('orders')}
          className={`px-5 py-3 text-sm font-bold transition-all border-b-2 cursor-pointer whitespace-nowrap ${
            activeTab === 'orders'
              ? 'border-[#06392f] text-[#06392f]'
              : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4" /> Track Orders
          </div>
        </button>
        <button
          onClick={() => setActiveTab('returns')}
          className={`px-5 py-3 text-sm font-bold transition-all border-b-2 cursor-pointer whitespace-nowrap ${
            activeTab === 'returns'
              ? 'border-[#06392f] text-[#06392f]'
              : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center gap-2">
            <RefreshCcw className="w-4 h-4" /> Returns & Refunds
          </div>
        </button>
        <button
          onClick={() => setActiveTab('profile')}
          className={`px-5 py-3 text-sm font-bold transition-all border-b-2 cursor-pointer whitespace-nowrap ${
            activeTab === 'profile'
              ? 'border-[#06392f] text-[#06392f]'
              : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center gap-2">
            <UserIcon className="w-4 h-4" /> Profile Settings
          </div>
        </button>
      </div>

      {/* Tab Content */}
      <div className="pt-2">
        {/* PROFILE TAB */}
        {activeTab === 'profile' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Personal Info */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2.5 bg-[#06392f]/10 text-[#06392f] rounded-xl">
                  <UserIcon className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-bold text-slate-900">Personal Information</h2>
              </div>
              
              {profileMessage.text && (
                <div className={`p-3 mb-5 rounded-xl text-xs flex items-center gap-2 border ${profileMessage.type === 'success' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{profileMessage.text}</span>
                </div>
              )}

              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Full Name</label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
                    />
                    <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Email Address</label>
                  <div className="relative">
                    <input
                      type="email"
                      disabled
                      value={user.email}
                      className="w-full bg-slate-100 border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-slate-500 cursor-not-allowed"
                    />
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Phone Number</label>
                  <div className="relative">
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. 08012345678"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
                    />
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={profileLoading}
                    className="bg-[#06392f] hover:bg-[#03241e] text-white font-semibold py-2.5 px-6 rounded-xl text-xs transition shadow-sm flex items-center gap-2 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    {profileLoading ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>

            {/* Password */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl">
                  <KeyRound className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-bold text-slate-900">Change Password</h2>
              </div>

              {passwordMessage.text && (
                <div className={`p-3 mb-5 rounded-xl text-xs flex items-center gap-2 border ${passwordMessage.type === 'success' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{passwordMessage.text}</span>
                </div>
              )}

              <form onSubmit={handleUpdatePassword} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Current Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-10 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
                    />
                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">New Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-10 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
                    />
                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Confirm New Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-10 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
                    />
                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={passwordLoading}
                    className="bg-amber-500 hover:bg-amber-600 text-white font-semibold py-2.5 px-6 rounded-xl text-xs transition shadow-sm flex items-center gap-2 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    {passwordLoading ? 'Updating...' : 'Update Password'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ORDERS TAB */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {ordersLoading ? (
              <div className="bg-white p-12 rounded-3xl border border-slate-200/80 shadow-xs text-center flex flex-col items-center justify-center min-h-[30vh]">
                <Package className="w-10 h-10 text-emerald-600 animate-bounce mb-3" />
                <p className="text-sm font-semibold text-slate-700">Loading your orders...</p>
              </div>
            ) : (() => {
              const confirmedOrders = customerOrders;
              if (confirmedOrders.length === 0) {
                return (
                  <div className="bg-white p-8 sm:p-12 rounded-3xl border border-slate-200/80 shadow-xs text-center flex flex-col items-center justify-center min-h-[40vh]">
                    <div className="w-20 h-20 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mb-6">
                      <MapPin className="w-10 h-10" />
                    </div>
                    <h2 className="text-xl font-bold text-slate-900">No Orders Yet</h2>
                    <p className="text-slate-500 text-sm max-w-sm mt-2 mb-6">
                      You haven't placed any orders. Browse our store to find your next favorite product.
                    </p>
                    <Link
                      href="/shop"
                      className="bg-[#06392f] hover:bg-[#03241e] text-white font-semibold py-3 px-8 rounded-xl text-sm transition shadow-sm inline-flex items-center gap-2"
                    >
                      Start Shopping <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                );
              }

              return (
                <div className="space-y-4">
                  <div className="flex items-center justify-between px-1">
                    <h3 className="font-bold text-slate-900 text-sm sm:text-base">Order History ({confirmedOrders.length})</h3>
                    <span className="text-xs text-slate-400">All purchased products</span>
                  </div>

                  {confirmedOrders.map((order) => {
                  const orderNum = order.order_no || `ORD-${order.reference.slice(0, 8).toUpperCase()}`;
                  const items = order.orderProducts || order.order_products || [];
                  const parsedOrderTotal = Number(order.total_price);
                  const totalPrice = Number.isFinite(parsedOrderTotal) ? parsedOrderTotal : 0;
                  const isPaid = order.payment_status?.toLowerCase() === 'paid';
                  const dateStr = new Date(order.created_at).toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  });
                  const status = order.order_status?.toLowerCase();
                  const deliveryLoc = order.shipping?.address || order.shipping_address || (order.shipping?.state ? `${order.shipping.lga ? order.shipping.lga + ', ' : ''}${order.shipping.state}` : 'Nationwide Express');

                  return (
                    <div 
                      key={order.id} 
                      className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-2xs p-4 sm:p-6 space-y-4"
                    >
                      {/* Order Header */}
                      <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                        <div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                            <Calendar className="w-3 h-3" /> Placed on {dateStr}
                          </span>
                          <h4 className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight">
                            {orderNum}
                          </h4>
                        </div>

                        <div>
                          {status === 'delivered' ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Delivered
                            </span>
                          ) : status === 'processing' ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-sky-100 text-sky-800">
                              <Truck className="w-3.5 h-3.5" /> Processing
                            </span>
                          ) : status === 'cancelled' ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800">
                              <AlertCircle className="w-3.5 h-3.5" /> Cancelled
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                              <Clock className="w-3.5 h-3.5" /> Order Placed
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="rounded-2xl bg-slate-50 border border-slate-100 p-3 space-y-3">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400">Delivery progress</p>
                            <p className="text-xs font-bold text-slate-800">{(order.delivery_status || status || 'PENDING').replaceAll('_', ' ')}</p>
                          </div>
                          <span className={`text-[11px] font-bold px-2 py-1 rounded-full ${isPaid ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                            {isPaid ? 'Paid' : 'Payment due on delivery'}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-500">
                          {['CREATED', 'PROCESSING', 'OUT_FOR_DELIVERY', 'DELIVERED'].map((step, index) => {
                            const current = order.delivery_status || order.order_status || 'CREATED';
                            const complete = current === 'DELIVERED' || (current === 'OUT_FOR_DELIVERY' && index < 3) || (current === 'PROCESSING' && index < 2) || (current === 'CREATED' && index < 1);
                            return <React.Fragment key={step}><span className={complete ? 'text-emerald-700' : ''}>{step.replaceAll('_', ' ')}</span>{index < 3 && <span className="text-slate-300">→</span>}</React.Fragment>;
                          })}
                        </div>
                        {(order.delivery_status === 'ASSIGNED' || order.delivery_status === 'OUT_FOR_DELIVERY') && (
                          deliveryOtps[order.reference]
                            ? <p className="text-sm font-black tracking-[0.3em] text-emerald-800">Delivery OTP: {deliveryOtps[order.reference]}</p>
                            : <button onClick={() => handleGenerateDeliveryOtp(order.reference)} className="text-xs font-bold text-emerald-800 underline">Generate delivery OTP to share on WhatsApp</button>
                        )}
                      </div>

                      {/* Line Items */}
                      <div className="divide-y divide-slate-100">
                        {items.map((item, idx) => {
                          const rawLineTotal = item.amount ?? item.total_price;
                          const parsedLineTotal = Number(rawLineTotal);
                          const itemTotal = Number.isFinite(parsedLineTotal)
                            ? parsedLineTotal
                            : (Number(item.product?.price) || Number(item.price) || 0) * item.quantity;
                          const img = item.product?.main_image_url || '/images/prod_iphone_14_pro.jpg';
                          const title = item.product?.title || `Product #${item.product_id || idx + 1}`;
                          const specs = typeof item.product?.specifications === 'string' ? item.product.specifications : '';

                          return (
                            <div key={item.id || idx} className="py-2.5 flex items-center justify-between gap-3">
                              <div className="flex items-center gap-3 min-w-0">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={img}
                                  alt={title}
                                  className="w-12 h-12 object-contain bg-slate-50 rounded-xl p-1 border border-slate-200/60 shrink-0"
                                />
                                <div className="min-w-0">
                                  <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">{title}</p>
                                  {specs && <p className="text-[11px] text-slate-500 truncate">{specs}</p>}
                                  <span className="text-[11px] text-slate-400">Qty: {item.quantity}</span>
                                </div>
                              </div>
                              <div className="flex items-center gap-3 shrink-0">
                                {(status === 'delivered' || order.delivery_status?.toUpperCase() === 'DELIVERED') && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setReviewTarget({
                                        orderReference: order.reference,
                                        productName: title,
                                        productReference: item.product?.reference,
                                        productImage: img,
                                        category: item.product?.category?.name,
                                      })
                                    }
                                    className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-lg transition cursor-pointer"
                                  >
                                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                    Leave Review
                                  </button>
                                )}
                                <span className="text-xs sm:text-sm font-bold text-slate-900">
                                  ₦{itemTotal.toLocaleString('en-NG')}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Footer Info */}
                      <div className="border-t border-slate-100 pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${isPaid ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
                            <CreditCard className="w-3 h-3" />
                            {isPaid ? 'Paid' : 'Pay on delivery'}
                          </span>
                          <span className="inline-flex items-center gap-1 text-slate-500 truncate text-[11px] max-w-[200px] sm:max-w-xs" title={deliveryLoc}>
                            <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate">{deliveryLoc}</span>
                          </span>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-3 pt-1 sm:pt-0">
                          <span className="text-slate-500">Order Total:</span>
                          <span className="text-sm sm:text-base font-black text-[#06392f]">
                            ₦{totalPrice.toLocaleString('en-NG')}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })()}
          </div>
        )}

        {/* RETURNS TAB */}
        {activeTab === 'returns' && (
          <div className="bg-white p-8 sm:p-12 rounded-3xl border border-slate-200/80 shadow-xs text-center flex flex-col items-center justify-center min-h-[40vh]">
            <div className="w-20 h-20 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mb-6">
              <RefreshCcw className="w-10 h-10" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">No Active Returns</h2>
            <p className="text-slate-500 text-sm max-w-sm mt-2 mb-6">
              You don't have any ongoing return requests. If you need help with an order, please contact support.
            </p>
            <button
              onClick={() => window.location.href = 'mailto:support@stwis.com'}
              className="bg-amber-500 hover:bg-amber-600 text-white font-semibold py-3 px-8 rounded-xl text-sm transition shadow-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <Headset className="w-4 h-4" /> Contact Support
            </button>
          </div>
        )}
      </div>

      <WriteReviewModal
        isOpen={Boolean(reviewTarget)}
        onClose={() => {
          if (reviewTarget?.orderReference) {
            markDeliveryReviewPrompted(reviewTarget.orderReference);
          }
          setReviewTarget(null);
        }}
        productName={reviewTarget?.productName || ''}
        productReference={reviewTarget?.productReference}
        productImage={reviewTarget?.productImage}
        category={reviewTarget?.category}
        onReviewSubmitted={() => {
          if (reviewTarget?.orderReference) {
            markDeliveryReviewPrompted(reviewTarget.orderReference);
          }
        }}
      />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-sm text-slate-500">Loading dashboard...</div>}>
      <DashboardContent />
    </Suspense>
  );
}
