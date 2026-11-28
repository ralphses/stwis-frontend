'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Product } from '@/types';
import { getCategoryName } from '@/lib/products';
import { idbGet, idbSet } from '@/lib/storage';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminSignOutModal } from '@/components/admin/AdminSignOutModal';
import { ProductsKpiCards } from '@/components/admin/ProductsKpiCards';
import { ProductsMobileList } from '@/components/admin/ProductsMobileList';
import { ProductsTable } from '@/components/admin/ProductsTable';
import { ProductFormModal, ProductFormData } from '@/components/admin/ProductFormModal';
import { AdminPagination } from '@/components/admin/AdminPagination';
import { 
  Package, 
  Plus, 
  Search, 
  RefreshCw, 
  Menu, 
  LogOut, 
  X,
  SlidersHorizontal,
  CheckCircle2
} from 'lucide-react';
import Link from 'next/link';
import { isAdminRole, isSuperAdmin, canAccessAdminPage } from '@/lib/auth';

const STORAGE_KEY = 'stwis_admin_products';
const ITEMS_PER_PAGE = 20;

export default function AdminProductsPage() {
  const router = useRouter();
  const { user, logout, isAuthenticated } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showSignOutModal, setShowSignOutModal] = useState(false);

  // Products State
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [stockFilter, setStockFilter] = useState<'All' | 'In Stock' | 'Low Stock'>('All');
  const [currentPage, setCurrentPage] = useState(1);

  // Modal State
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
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
      } else if (!canAccessAdminPage(user, '/admin/products')) {
        router.push('/admin/dashboard?error=restricted');
      }
    }
  }, [isAuthenticated, user, router, mounted]);

  // Helper to normalize any product's category and images
  const normalizeProduct = (p: Product): Product => {
    const catName = getCategoryName(p);
    const rawOthers = (p as any).other_images || p.images || [];
    const imagesList: { id: number; product_id: number; image_url: string }[] = [];
    if (Array.isArray(rawOthers)) {
      rawOthers.forEach((img: any, idx: number) => {
        const url = typeof img === 'string' ? img : img?.image_url;
        if (url) {
          imagesList.push({
            id: typeof img === 'object' && img?.id ? img.id : idx + 1,
            product_id: p.id,
            image_url: url,
          });
        }
      });
    }

    return {
      ...p,
      images: imagesList.length > 0 ? imagesList : p.images,
      other_images: Array.isArray((p as any).other_images) ? (p as any).other_images : imagesList.map((i) => i.image_url),
      category: {
        id: p.category?.id || p.category_id || 1,
        name: catName,
        reference: p.category?.reference || catName.toLowerCase(),
      },
    } as any;
  };

  // Helper to remove accidental duplicate items (from multiple submit clicks)
  const deduplicateProducts = (list: Product[]): Product[] => {
    const seen = new Set<string>();
    return list.filter((p) => {
      const title = (p.title || '').trim().toLowerCase();
      const price = Number(p.price) || 0;
      const specs = typeof p.specifications === 'string' ? p.specifications.trim().toLowerCase() : '';
      const sig = `${title}_${price}_${specs}`;
      if (seen.has(sig)) {
        return false;
      }
      seen.add(sig);
      return true;
    });
  };

  // Load products (Unified backend API is single source of truth)
  const fetchProducts = async () => {
    setLoading(true);
    try {
      // 1. Fetch live admin products from backend API (database)
      let apiProducts: Product[] = [];
      try {
        const res = await api.getAdminProducts();
        if (res.success && res.data && Array.isArray(res.data.products) && res.data.products.length > 0) {
          apiProducts = res.data.products.map(normalizeProduct);
        } else {
          const shopRes = await api.getShop({ quantity: 50 });
          if (shopRes.success && shopRes.data && Array.isArray(shopRes.data.products) && shopRes.data.products.length > 0) {
            apiProducts = shopRes.data.products.map(normalizeProduct);
          }
        }
      } catch (e) {
        console.warn('API getAdminProducts error, falling back:', e);
      }

      if (apiProducts.length > 0) {
        const finalList = deduplicateProducts(apiProducts);
        setProducts(finalList);
        saveProductsToStorage(finalList);
        return;
      }

      // 2. Fallback to cached products only if backend API is unreachable
      let localProducts: Product[] = [];
      if (typeof window !== 'undefined') {
        try {
          const idbData = await idbGet<Product[]>(STORAGE_KEY);
          if (Array.isArray(idbData) && idbData.length > 0) {
            localProducts = idbData.map(normalizeProduct);
          }
        } catch (e) {
          console.warn('IndexedDB read error:', e);
        }

        if (localProducts.length === 0) {
          const cached = localStorage.getItem(STORAGE_KEY);
          if (cached) {
            try {
              const parsed = JSON.parse(cached);
              if (Array.isArray(parsed) && parsed.length > 0) {
                localProducts = parsed.map(normalizeProduct);
              }
            } catch {
              localStorage.removeItem(STORAGE_KEY);
            }
          }
        }
      }

      const finalList = deduplicateProducts(localProducts);
      setProducts(finalList);
    } catch (err) {
      console.warn('Error loading products catalog:', err);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (mounted && isAuthenticated) {
      fetchProducts();
    }
  }, [mounted, isAuthenticated]);

  const saveProductsToStorage = async (updated: Product[]) => {
    setProducts(updated);
    if (typeof window !== 'undefined') {
      try {
        await idbSet(STORAGE_KEY, updated);
      } catch (e) {
        console.warn('IndexedDB write error:', e);
      }
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // QuotaExceededError is safely caught and ignored since IndexedDB stores full content
      }
    }
  };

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

  // Add / Edit Handlers
  const handleOpenAdd = () => {
    setEditingProduct(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product);
    setIsFormModalOpen(true);
  };

  const handleSaveProduct = async (formData: ProductFormData) => {
    // Validate maximum 5 featured products allowed
    if (formData.featured) {
      const otherFeaturedCount = products.filter((p) => p.featured && p.id !== formData.id).length;
      if (otherFeaturedCount >= 5) {
        showToast('Maximum 5 featured products allowed. Unfeature another product first.');
        return;
      }
    }

    if (formData.id) {
      // Editing existing
      const updated = products.map((p) => {
        if (p.id === formData.id) {
          return {
            ...p,
            title: formData.title,
            price: formData.price,
            original_price: formData.original_price,
            quantity: formData.quantity,
            main_image_url: formData.main_image_url,
            images: (formData.images || []).map((url, i) => ({
              id: Date.now() + i,
              product_id: p.id,
              image_url: url,
            })),
            other_images: formData.images || [],
            specifications: formData.specifications,
            featured: formData.featured,
            is_deal: formData.is_deal,
            bidding: formData.is_deal,
            category: {
              id: p.category?.id || 1,
              reference: formData.category.toLowerCase(),
              name: formData.category,
            },
          };
        }
        return p;
      });
      saveProductsToStorage(updated);
      showToast(`Updated "${formData.title}"`);

      // Sync edit to backend API
      try {
        const target = products.find((p) => p.id === formData.id);
        if (target) {
          await api.updateAdminProduct(target.reference || target.id, {
            title: formData.title,
            price: formData.price,
            original_price: formData.original_price,
            quantity: formData.quantity,
            main_image_url: formData.main_image_url,
            images: (formData.images || []).map((url, i) => ({
              id: Date.now() + i,
              product_id: target.id,
              image_url: url,
            })),
            other_images: formData.images || [],
            specifications: formData.specifications,
            featured: formData.featured,
            is_deal: formData.is_deal,
          } as any);
          fetchProducts();
        }
      } catch (e) {
        console.warn('API update failed:', e);
      }
    } else {
      // Prevent accidental duplicate addition
      const isDuplicate = products.some(
        (p) =>
          p.title.trim().toLowerCase() === formData.title.trim().toLowerCase() &&
          Number(p.price) === Number(formData.price) &&
          (typeof p.specifications === 'string' ? p.specifications.trim() : '') === formData.specifications.trim()
      );
      if (isDuplicate) {
        showToast(`"${formData.title}" is already in catalog`);
        return;
      }

      // Adding new product directly to backend database API
      try {
        const apiRes = await api.createAdminProduct({
          title: formData.title,
          price: Number(formData.price),
          original_price: formData.original_price ? Number(formData.original_price) : undefined,
          quantity: Number(formData.quantity) || 1,
          category: formData.category,
          main_image_url: formData.main_image_url,
          images: formData.images,
          specifications: formData.specifications,
          featured: formData.featured,
          is_deal: formData.is_deal,
        });

        if (apiRes.success && apiRes.data?.product) {
          const synced = normalizeProduct(apiRes.data.product);
          const next = [synced, ...products.filter((p) => p.id !== synced.id && p.reference !== synced.reference)];
          saveProductsToStorage(next);
          showToast(`Added "${formData.title}" to catalog`);
          return;
        } else {
          showToast(apiRes.message || 'Failed to add product to catalog');
        }
      } catch (err: any) {
        console.error('API product creation error:', err);
        showToast(err?.message || 'Error saving product to catalog');
      }
    }
  };

  const handleDelete = (product: Product) => {
    if (!isSuperAdmin(user?.role)) {
      showToast('Access Denied: Only Super Admin has permission to delete products.');
      return;
    }

    const confirmDelete = window.confirm(`Are you sure you want to remove "${product.title}" from inventory?`);
    if (!confirmDelete) return;

    const updated = products.filter((p) => p.id !== product.id);
    saveProductsToStorage(updated);
    showToast(`Removed "${product.title}"`);

    // Sync deletion to backend
    api.deleteAdminProduct(product.reference || product.id).catch((err) => {
      console.warn('API delete failed:', err);
    });
  };

  const handleToggleFeatured = async (product: Product) => {
    const willBeFeatured = !product.featured;
    if (willBeFeatured) {
      const currentFeaturedCount = products.filter((p) => p.featured && p.id !== product.id).length;
      if (currentFeaturedCount >= 5) {
        showToast('Maximum 5 featured products allowed. Unfeature another product first.');
        return;
      }
    }

    const updated = products.map((p) => {
      if (p.id === product.id) {
        return { ...p, featured: willBeFeatured };
      }
      return p;
    });
    saveProductsToStorage(updated);
    showToast(`${product.title} ${willBeFeatured ? 'marked as featured' : 'removed from featured'}`);

    try {
      await api.updateAdminProduct(product.reference || product.id, {
        featured: willBeFeatured,
      });
      fetchProducts();
    } catch (err) {
      console.warn('API update featured failed:', err);
    }
  };

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return products.filter((prod) => {
      // Category filter
      if (categoryFilter !== 'All' && getCategoryName(prod).toLowerCase() !== categoryFilter.toLowerCase()) {
        return false;
      }

      // Stock filter
      if (stockFilter === 'In Stock' && (prod.quantity ?? 10) <= 0) {
        return false;
      }
      if (stockFilter === 'Low Stock' && (prod.quantity ?? 10) > 3) {
        return false;
      }

      // Search match
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const title = (prod.title || '').toLowerCase();
        const ref = (prod.reference || '').toLowerCase();
        const cat = getCategoryName(prod).toLowerCase();
        const specs = typeof prod.specifications === 'string' ? prod.specifications.toLowerCase() : '';
        return title.includes(q) || ref.includes(q) || cat.includes(q) || specs.includes(q);
      }

      return true;
    });
  }, [products, categoryFilter, stockFilter, searchQuery]);

  // Reset page on search or filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, categoryFilter, stockFilter]);

  // Paginated 20 products per table page
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredProducts, currentPage]);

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
              <Package className="w-5 h-5 text-[#06392f] hidden sm:block" />
              <h1 className="font-bold text-slate-800 text-base sm:text-lg">Products & Inventory</h1>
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
          {/* Top KPI Cards */}
          <ProductsKpiCards products={products} />

          {/* Table & List Container Card */}
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden flex flex-col p-3 sm:p-6">
            {/* Toolbar: Search, Add Product, Refresh */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4">
              {/* Search Bar */}
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="Search product name, specs, reference..."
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

              {/* Action Buttons */}
              <div className="flex items-center gap-2 self-stretch sm:self-auto justify-end">
                <button
                  onClick={fetchProducts}
                  disabled={loading}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200/80 rounded-xl transition cursor-pointer"
                  title="Refresh products list"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                  <span className="hidden sm:inline">Refresh</span>
                </button>

                <button
                  onClick={handleOpenAdd}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#06392f] hover:bg-[#042820] rounded-xl transition shadow-xs cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Product</span>
                </button>
              </div>
            </div>

            {/* Filters Row: Categories & Stock Status */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 pb-3 mb-2 border-b border-slate-100">
              {/* Category Pills (Touch-friendly horizontal scroll) */}
              <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 no-scrollbar">
                {(['All', 'Phones', 'Laptops', 'Desktops', 'Accessories'] as const).map((cat) => {
                  const isActive = categoryFilter === cat;
                  const count = cat === 'All' 
                    ? products.length 
                    : products.filter((p) => getCategoryName(p).toLowerCase() === cat.toLowerCase()).length;

                  return (
                    <button
                      key={cat}
                      onClick={() => setCategoryFilter(cat)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer flex items-center gap-1.5 shrink-0 ${
                        isActive
                          ? 'bg-[#06392f] text-white shadow-2xs font-bold'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
                      }`}
                    >
                      <span>{cat}</span>
                      <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                        isActive ? 'bg-emerald-800 text-emerald-100' : 'bg-slate-200 text-slate-700'
                      }`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Stock Filter Pills */}
              <div className="flex items-center gap-1 self-end sm:self-auto text-xs">
                <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 mr-1 hidden sm:inline" />
                {(['All', 'In Stock', 'Low Stock'] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setStockFilter(filter)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                      stockFilter === filter
                        ? 'bg-slate-800 text-white'
                        : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </div>

            {/* Accessible Mobile Card List View (Phones & Small Tablets) */}
            <ProductsMobileList
              products={paginatedProducts}
              canDelete={isSuperAdmin(user?.role)}
              onEdit={handleOpenEdit}
              onDelete={handleDelete}
              onToggleFeatured={handleToggleFeatured}
            />

            {/* Desktop / Tablet Table View */}
            <ProductsTable
              products={paginatedProducts}
              canDelete={isSuperAdmin(user?.role)}
              onEdit={handleOpenEdit}
              onDelete={handleDelete}
              onToggleFeatured={handleToggleFeatured}
            />

            {/* Table Pagination (20 items per page) */}
            <AdminPagination
              currentPage={currentPage}
              totalItems={filteredProducts.length}
              itemsPerPage={ITEMS_PER_PAGE}
              onPageChange={setCurrentPage}
              itemLabel="products"
            />
          </div>
        </div>
      </main>

      {/* Add / Edit Product Modal */}
      <ProductFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSave={handleSaveProduct}
        initialData={editingProduct}
        featuredCount={products.filter((p) => p.featured).length}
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
