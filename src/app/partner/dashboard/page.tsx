'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { isSuperAdmin } from '@/lib/auth';
import { api } from '@/lib/api';
import { Product } from '@/types';
import {
  Package,
  Plus,
  TrendingUp,
  Boxes,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Store,
  LogOut,
  ShieldCheck,
  Search,
} from 'lucide-react';

export default function PartnerDashboardPage() {
  const router = useRouter();
  const { user, isLoading: authLoading, logout } = useAuth();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // New product form
  const [formData, setFormData] = useState({
    title: '',
    category: 'Smartphones',
    price: '',
    original_price: '',
    quantity: '1',
    brand: '',
    main_image_url: '',
    description: '',
  });

  // Auth gate: partner or superadmin can access
  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/login');
        return;
      }
      const role = user.role?.toLowerCase();
      if (role !== 'partner' && !isSuperAdmin(user.role)) {
        router.push('/');
      }
    }
  }, [user, authLoading, router]);

  // Load products
  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await api.getAdminProducts();
      if (res.success && res.data?.products) {
        setProducts(res.data.products);
      }
    } catch (err: unknown) {
      console.error('Failed to load partner products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchProducts();
    }
  }, [user]);

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!formData.title || !formData.price || !formData.quantity) {
      setErrorMsg('Please fill in product title, price, and quantity.');
      return;
    }

    try {
      setSubmitting(true);
      await api.createAdminProduct({
        title: formData.title,
        category: formData.category,
        price: parseFloat(formData.price),
        original_price: formData.original_price ? parseFloat(formData.original_price) : undefined,
        quantity: parseInt(formData.quantity, 10),
        main_image_url: formData.main_image_url || 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop&q=80',
        images: formData.main_image_url ? [formData.main_image_url] : [],
        description: formData.description,
        specifications: {
          'Seller': user?.name || 'Verified Partner',
          'Brand': formData.brand || 'Partner Brand',
        },
      });

      setSuccessMsg('Product successfully published to store!');
      setShowAddModal(false);
      setFormData({
        title: '',
        category: 'Smartphones',
        price: '',
        original_price: '',
        quantity: '1',
        brand: '',
        main_image_url: '',
        description: '',
      });
      fetchProducts();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to upload product. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || (!user && !authLoading)) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
        <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
      </div>
    );
  }

  const filteredProducts = products.filter((p) => {
    const titleMatch = p.title?.toLowerCase().includes(searchTerm.toLowerCase());
    const catName = typeof p.category === 'object' ? p.category?.name : String(p.category || '');
    const catMatch = catName.toLowerCase().includes(searchTerm.toLowerCase());
    return titleMatch || catMatch;
  });

  const totalInventory = products.reduce((acc, p) => acc + (p.quantity || 0), 0);
  const activeListings = products.length;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col">
      {/* Top Header */}
      <header className="bg-slate-800/90 border-b border-slate-700/80 sticky top-0 z-30 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary-600 to-emerald-500 flex items-center justify-center text-white font-black shadow-lg">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-base text-white tracking-tight">Partner Portal</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> Verified Merchant
                </span>
              </div>
              <p className="text-xs text-slate-400">{user?.name || user?.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-600 hover:bg-primary-500 text-white text-xs font-semibold shadow-md transition"
            >
              <Plus className="w-4 h-4" />
              Upload Product
            </button>
            <button
              type="button"
              onClick={() => logout()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/50 text-xs font-medium transition"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full space-y-6">
        {/* Banner Alert for SuperAdmin acting as partner */}
        {isSuperAdmin(user?.role) && (
          <div className="p-3 bg-primary-950/50 border border-primary-500/30 rounded-xl text-xs text-primary-300 flex items-center justify-between">
            <span>Logged in with Super Admin privileges. You can manage partner inventory directly.</span>
            <button
              onClick={() => router.push('/admin/dashboard')}
              className="underline font-semibold hover:text-white ml-2"
            >
              Return to Admin Dashboard
            </button>
          </div>
        )}

        {successMsg && (
          <div className="p-4 bg-emerald-500/20 border border-emerald-500/40 rounded-xl text-sm text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Active Listings</span>
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
                <Boxes className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-2 text-2xl font-bold text-white">{activeListings}</div>
            <div className="mt-1 text-xs text-slate-400">Products in system</div>
          </div>

          <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Total Inventory Units</span>
              <div className="p-2 rounded-lg bg-primary-500/10 text-primary-400">
                <Package className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-2 text-2xl font-bold text-white">{totalInventory}</div>
            <div className="mt-1 text-xs text-slate-400">Items available in stock</div>
          </div>

          <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Merchant Status</span>
              <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
                <ShieldCheck className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-2 text-2xl font-bold text-emerald-400">Approved</div>
            <div className="mt-1 text-xs text-slate-400">Verified by Super Admin</div>
          </div>

          <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Sales Channel</span>
              <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-2 text-2xl font-bold text-white">Direct</div>
            <div className="mt-1 text-xs text-slate-400">STWIS Marketplace</div>
          </div>
        </div>

        {/* Products Management Card */}
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-700/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-white">Your Product Catalog</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Upload and manage devices you have listed for sale on the marketplace.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 pr-3 py-1.5 text-xs bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-primary-500"
                />
              </div>

              <button
                type="button"
                onClick={() => setShowAddModal(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-600 hover:bg-primary-500 text-white text-xs font-semibold transition"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Device
              </button>
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center">
              <Loader2 className="w-8 h-8 animate-spin text-primary-500 mx-auto" />
              <p className="mt-3 text-sm text-slate-400 font-medium">Loading catalog...</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-12 h-12 bg-slate-700/50 rounded-full flex items-center justify-center mx-auto text-slate-400 mb-3">
                <Boxes className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-semibold text-white">No products found</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                {searchTerm ? 'No products match your search query.' : 'Click "Upload Product" above to list your first device for sale.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-700/60 text-left text-xs">
                <thead className="bg-slate-900/50 text-slate-400 uppercase tracking-wider font-semibold">
                  <tr>
                    <th className="px-6 py-3">Product</th>
                    <th className="px-6 py-3">Category</th>
                    <th className="px-6 py-3">Price</th>
                    <th className="px-6 py-3">Stock Quantity</th>
                    <th className="px-6 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/40 text-slate-300">
                  {filteredProducts.map((p) => {
                    const categoryLabel = typeof p.category === 'object' ? p.category?.name : (p.category || 'General');
                    const brandLabel = typeof p.brand === 'object' ? p.brand?.name : (p.brand || '');
                    const imageUrl = p.main_image_url || p.images?.[0]?.image_url || 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=100';
                    const qty = p.quantity || 0;

                    return (
                      <tr key={p.id} className="hover:bg-slate-700/30 transition">
                        <td className="px-6 py-3.5">
                          <div className="flex items-center gap-3">
                            <img
                              src={imageUrl}
                              alt={p.title}
                              className="w-10 h-10 rounded-lg object-cover bg-slate-900 border border-slate-700 shrink-0"
                            />
                            <div>
                              <div className="font-semibold text-white">{p.title}</div>
                              {brandLabel && <div className="text-[11px] text-slate-400">{brandLabel}</div>}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-3.5">{categoryLabel}</td>
                        <td className="px-6 py-3.5 font-bold text-white">
                          ${Number(p.price).toLocaleString()}
                        </td>
                        <td className="px-6 py-3.5">
                          <span className={`font-semibold ${qty > 5 ? 'text-emerald-400' : qty > 0 ? 'text-amber-400' : 'text-rose-400'}`}>
                            {qty} units
                          </span>
                        </td>
                        <td className="px-6 py-3.5">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            Live on Store
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Upload Product Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-xl p-6 shadow-2xl relative my-8">
            <h3 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
              <Store className="w-5 h-5 text-primary-400" /> Upload Product for Sale
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Your device will be published directly to the STWIS catalog for customer purchase.
            </p>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleCreateProduct} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Device Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. iPhone 14 Pro 128GB Space Black"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-primary-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Category *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-primary-500"
                  >
                    <option value="Smartphones">Smartphones</option>
                    <option value="Laptops">Laptops</option>
                    <option value="Audio">Audio & Accessories</option>
                    <option value="Wearables">Wearables</option>
                    <option value="Gaming">Gaming & Consoles</option>
                    <option value="Parts">Replacement Parts</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Brand</label>
                  <input
                    type="text"
                    placeholder="e.g. Apple, Samsung, Dell"
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-primary-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Selling Price ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="e.g. 799"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Original Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="e.g. 999"
                    value={formData.original_price}
                    onChange={(e) => setFormData({ ...formData, original_price: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Stock Quantity *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="e.g. 10"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-primary-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Product Image URL</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={formData.main_image_url}
                  onChange={(e) => setFormData({ ...formData, main_image_url: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-primary-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Product Description</label>
                <textarea
                  rows={2}
                  placeholder="Include details about warranty, accessories included, storage capacity, etc."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-primary-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-700">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-700/60 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-primary-600 hover:bg-primary-500 text-white text-xs font-semibold shadow-md transition disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Publishing...
                    </>
                  ) : (
                    'Publish Device'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
