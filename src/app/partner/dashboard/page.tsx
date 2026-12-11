'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { isSuperAdmin } from '@/lib/auth';
import { api } from '@/lib/api';
import { Product } from '@/types';
import { ProductFormData, ProductFormModal } from '@/components/products/ProductFormModal';
import { formatNaira } from '@/lib/currency';
import { AlertCircle, Boxes, CheckCircle2, Edit3, Loader2, LogOut, Package, Plus, Search, ShieldCheck, Store, TrendingUp } from 'lucide-react';
import { SupportContact } from '@/components/support/SupportContact';

export default function PartnerDashboardPage() {
  const router = useRouter();
  const { user, isLoading: authLoading, logout } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!authLoading) {
      if (!user) return router.push('/login');
      const role = user.role?.toLowerCase();
      if (role !== 'partner' && !isSuperAdmin(user.role)) router.push('/');
    }
  }, [user, authLoading, router]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = isSuperAdmin(user?.role) ? await api.getAdminProducts() : await api.getPartnerProducts();
      if (response.success && response.data?.products) setProducts(response.data.products);
      else setProducts([]);
    } catch {
      setErrorMsg('Unable to load your products.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (user) fetchProducts(); }, [user]);

  const openCreate = () => { setEditingProduct(null); setErrorMsg(null); setShowForm(true); };
  const openEdit = (product: Product) => { setEditingProduct(product); setErrorMsg(null); setShowForm(true); };

  const saveProduct = async (formData: ProductFormData) => {
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const payload = {
        title: formData.title,
        category: formData.category,
        price: formData.price,
        original_price: formData.original_price,
        quantity: formData.quantity,
        grade: formData.grade,
        main_image_url: formData.main_image_url,
        images: formData.images,
        other_images: formData.images,
        specifications: formData.specifications,
        description: formData.description,
        included_items: formData.included_items,
      };
      const response = editingProduct
        ? (isSuperAdmin(user?.role) ? await api.updateAdminProduct(editingProduct.reference || editingProduct.id, payload) : await api.updatePartnerProduct(editingProduct.reference || editingProduct.id, payload))
        : (isSuperAdmin(user?.role) ? await api.createAdminProduct(payload) : await api.createPartnerProduct(payload));
      if (!response.success) throw new Error(response.message || 'Unable to save product.');
      setSuccessMsg(editingProduct ? 'Product updated successfully.' : 'Product published successfully.');
      setShowForm(false);
      setEditingProduct(null);
      await fetchProducts();
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : 'Unable to save product.');
      throw error;
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || !user) return <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white"><Loader2 className="w-8 h-8 animate-spin text-primary-500" /></div>;

  const filteredProducts = products.filter((product) => {
    const query = searchTerm.toLowerCase();
    const category = typeof product.category === 'object' ? product.category?.name : String(product.category || '');
    return product.title?.toLowerCase().includes(query) || category.toLowerCase().includes(query);
  });
  const totalInventory = products.reduce((total, product) => total + (product.quantity || 0), 0);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      <header className="bg-slate-800/90 border-b border-slate-700/80 sticky top-0 z-30 backdrop-blur-md"><div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between"><div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary-600 to-emerald-500 flex items-center justify-center"><Store className="w-5 h-5" /></div><div><div className="flex items-center gap-2"><span className="font-bold">Partner Portal</span><span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"><ShieldCheck className="w-3 h-3 inline mr-1" />Verified Merchant</span></div><p className="text-xs text-slate-400">{user.name || user.email}</p></div></div><div className="flex items-center gap-3"><button type="button" onClick={openCreate} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-600 hover:bg-primary-500 text-white text-xs font-semibold"><Plus className="w-4 h-4" />Upload Product</button><button type="button" onClick={() => logout()} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-slate-400 hover:text-white text-xs"><LogOut className="w-4 h-4" />Sign Out</button></div></div></header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {isSuperAdmin(user.role) && <div className="p-3 bg-primary-950/50 border border-primary-500/30 rounded-xl text-xs text-primary-300 flex justify-between">Logged in with Super Admin privileges. You can manage partner inventory directly.<button onClick={() => router.push('/admin/dashboard')} className="underline font-semibold">Return to Admin Dashboard</button></div>}
        {successMsg && <div className="p-4 bg-emerald-500/20 border border-emerald-500/40 rounded-xl text-sm text-emerald-300 flex gap-2"><CheckCircle2 className="w-5 h-5" />{successMsg}</div>}
        {errorMsg && <div className="p-4 bg-rose-500/20 border border-rose-500/40 rounded-xl text-sm text-rose-300 flex gap-2"><AlertCircle className="w-5 h-5" />{errorMsg}</div>}
        <SupportContact variant="dark" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"><Metric icon={<Boxes className="w-5 h-5" />} label="Active Listings" value={products.length} note="Products in system" /><Metric icon={<Package className="w-5 h-5" />} label="Total Inventory Units" value={totalInventory} note="Items available in stock" /><Metric icon={<ShieldCheck className="w-5 h-5" />} label="Merchant Status" value="Approved" note="Verified by Super Admin" /><Metric icon={<TrendingUp className="w-5 h-5" />} label="Sales Channel" value="Direct" note="STWIS Marketplace" /></div>
        <section className="bg-slate-800/80 border border-slate-700/80 rounded-xl overflow-hidden"><div className="p-5 border-b border-slate-700/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"><div><h2 className="font-bold">Your Product Catalog</h2><p className="text-xs text-slate-400 mt-1">Upload and manage devices listed for sale.</p></div><div className="flex gap-3"><div className="relative"><Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" /><input placeholder="Search products..." value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} className="pl-9 pr-3 py-1.5 text-xs bg-slate-900 border border-slate-700 rounded-lg text-white" /></div><button type="button" onClick={openCreate} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-600 text-white text-xs font-semibold"><Plus className="w-3.5 h-3.5" />Add Product</button></div></div>{loading ? <div className="p-12 text-center"><Loader2 className="w-8 h-8 animate-spin text-primary-500 mx-auto" /><p className="mt-3 text-sm text-slate-400">Loading catalog...</p></div> : filteredProducts.length === 0 ? <div className="p-12 text-center text-sm text-slate-400">No products found.</div> : <div className="overflow-x-auto"><table className="min-w-full divide-y divide-slate-700/60 text-left text-xs"><thead className="bg-slate-900/50 text-slate-400 uppercase"><tr><th className="px-6 py-3">Product</th><th className="px-6 py-3">Category</th><th className="px-6 py-3">Price</th><th className="px-6 py-3">Stock</th><th className="px-6 py-3">Status</th><th className="px-6 py-3">Action</th></tr></thead><tbody className="divide-y divide-slate-700/40">{filteredProducts.map((product) => { const category = typeof product.category === 'object' ? product.category?.name : (product.category || 'General'); const image = product.main_image_url || product.images?.[0]?.image_url || '/images/prod_iphone_14_pro.jpg'; return <tr key={product.id}><td className="px-6 py-3.5"><div className="flex items-center gap-3"><img src={image} alt={product.title} className="w-10 h-10 rounded-lg object-cover" /><div><div className="font-semibold text-white">{product.title}</div><div className="text-[11px] text-slate-400">{typeof product.brand === 'object' ? product.brand?.name : product.brand}</div></div></div></td><td className="px-6 py-3.5">{category}</td><td className="px-6 py-3.5 font-bold text-white">{formatNaira(product.price)}</td><td className="px-6 py-3.5">{product.quantity || 0} units</td><td className="px-6 py-3.5 text-emerald-400">Live on Store</td><td className="px-6 py-3.5"><button type="button" onClick={() => openEdit(product)} className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-600 text-slate-300 hover:text-white"><Edit3 className="w-3.5 h-3.5" />Edit</button></td></tr>; })}</tbody></table></div>}</section>
      </main>
      <ProductFormModal isOpen={showForm} onClose={() => { setShowForm(false); setEditingProduct(null); }} onSave={saveProduct} initialData={editingProduct} />
      {submitting && <div className="fixed inset-0 z-[70] bg-black/30 pointer-events-none" />}
    </div>
  );
}

function Metric({ icon, label, value, note }: { icon: React.ReactNode; label: string; value: React.ReactNode; note: string }) {
  return <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-5"><div className="flex justify-between"><span className="text-xs text-slate-400 uppercase tracking-wider">{label}</span><span className="text-emerald-400">{icon}</span></div><div className="mt-2 text-2xl font-bold text-white">{value}</div><div className="mt-1 text-xs text-slate-400">{note}</div></div>;
}
