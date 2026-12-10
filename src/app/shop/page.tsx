'use client';

import React, { useEffect, useState, useMemo, Suspense, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Category, Product } from '@/types';
import { getCategoryName, resolveCategoryName } from '@/lib/products';
import { ProductCard } from '@/components/product/ProductCard';
import { Filter, SlidersHorizontal, Search, RotateCcw, ChevronLeft, ChevronRight, ArrowUpDown } from 'lucide-react';
import { useDeviceModal } from '@/context/DeviceModalContext';

function ShopContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { openDeviceModal } = useDeviceModal();
  const openedProductRef = useRef<string | null>(null);
  const sharedProductReference = searchParams.get('product');

  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<(Category & { products_count: number })[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Filters state
  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [selectedBrand, setSelectedBrand] = useState(searchParams.get('brand') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('min_price') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('max_price') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(12);

  const totalCount = allProducts.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / itemsPerPage));

  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return allProducts.slice(start, start + itemsPerPage);
  }, [allProducts, currentPage, itemsPerPage]);

  const pageNumbers = useMemo(() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    if (currentPage <= 3) {
      return [1, 2, 3, 4, '...', totalPages];
    }
    if (currentPage >= totalPages - 2) {
      return [1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    }
    return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
  }, [totalPages, currentPage]);

  const SHOP_CATEGORIES = ['Laptops', 'Phones', 'Desktops', 'Accessories', 'Deals'];
  const categoryList = SHOP_CATEGORIES;

  const matchesCategory = (product: Product, cat: string) => {
    if (!cat || cat.toLowerCase() === 'all') return true;
    const catLower = cat.toLowerCase().trim();
    if (catLower === 'deals') {
      return Boolean(product.featured || product.bidding || product.is_deal);
    }
    const resolvedCat = getCategoryName(product).toLowerCase();
    if (resolvedCat === catLower) return true;

    const pCatName = (product.category?.name || '').toLowerCase();
    const titleLower = (product.title || '').toLowerCase();

    if (pCatName.includes(catLower) || catLower.includes(pCatName)) return true;

    if (catLower === 'phones') {
      return titleLower.includes('phone') || titleLower.includes('iphone') || titleLower.includes('samsung') || titleLower.includes('pixel') || titleLower.includes('galaxy');
    }
    if (catLower === 'laptops') {
      return titleLower.includes('laptop') || titleLower.includes('macbook') || titleLower.includes('thinkpad') || titleLower.includes('notebook') || titleLower.includes('xps') || titleLower.includes('spectre');
    }
    if (catLower === 'desktops') {
      return titleLower.includes('desktop') || titleLower.includes('pc') || titleLower.includes('tower') || titleLower.includes('elitedesk') || titleLower.includes('optiplex') || titleLower.includes('workstation') || titleLower.includes('imac') || titleLower.includes('mac studio') || titleLower.includes('prodesk');
    }
    if (catLower === 'accessories') {
      return titleLower.includes('accessory') || titleLower.includes('headphone') || titleLower.includes('earphone') || titleLower.includes('airpod') || titleLower.includes('charger') || titleLower.includes('cable') || titleLower.includes('keyboard') || titleLower.includes('mouse') || titleLower.includes('watch') || titleLower.includes('dock');
    }

    return titleLower.includes(catLower);
  };

  const brandList = useMemo(() => {
    return Array.from(
      new Set(
        brands
          .map((b: any) => {
            if (typeof b === 'object' && b !== null) {
              return String(b.brand || b.name || '').trim();
            }
            return String(b || '').trim();
          })
          .filter((val): val is string => Boolean(val) && val.toLowerCase() !== 'all')
      )
    );
  }, [brands]);

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 120, behavior: 'smooth' });
    }
  };

  const fetchCatalog = async (page = 1) => {
    setLoading(true);
    try {
      const categoryParam = resolveCategoryName(selectedCategory, categories);
      const isNumericCategory = /^\d+$/.test(selectedCategory.trim());
      const brandParam = (!selectedBrand || selectedBrand.toLowerCase() === 'all')
        ? undefined
        : [selectedBrand];

      const res = await api.getShop({
        keyword: keyword || undefined,
        // Resolve legacy numeric IDs client-side after the API returns its category list.
        category: categoryParam && !isNumericCategory ? categoryParam : undefined,
        brand: brandParam,
        min_price: minPrice ? Number(minPrice) : undefined,
        max_price: maxPrice ? Number(maxPrice) : undefined,
        sort: (sort === 'asc' || sort === 'desc') ? sort : 'desc',
        quantity: 50,
        page,
      });

      let fetchedProducts: Product[] = [];
      let total = 0;

      if (res.success && res.data) {
        fetchedProducts = (res.data.products || []).map((p) => {
          const catName = getCategoryName(p);
          return {
            ...p,
            category: {
              id: p.category?.id || p.category_id || 1,
              name: catName,
              reference: p.category?.reference || catName.toLowerCase(),
            },
          };
        });
        setCategories(res.data.categories || []);
        setBrands(res.data.brands || []);
      }


      // Filter by selected category (including legacy IDs and references).
      const effectiveCategory = resolveCategoryName(categoryParam, (res.data?.categories || categories) as Category[]);
      if (effectiveCategory) {
        fetchedProducts = fetchedProducts.filter((p) => matchesCategory(p, effectiveCategory));
      }

      // Client-side sorting for responsive updates
      if (sort === 'price_asc') {
        fetchedProducts.sort((a, b) => Number(a.price) - Number(b.price));
      } else if (sort === 'price_desc') {
        fetchedProducts.sort((a, b) => Number(b.price) - Number(a.price));
      } else if (sort === 'asc') {
        fetchedProducts.sort((a, b) => Number(a.id) - Number(b.id));
      } else if (sort === 'desc') {
        fetchedProducts.sort((a, b) => Number(b.id) - Number(a.id));
      }

      setAllProducts(fetchedProducts);
      setCurrentPage(1);
    } catch (err) {
      console.error('Failed to load shop catalog:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCatalog(1);
  }, [selectedCategory, selectedBrand, sort]);

  useEffect(() => {
    if (!sharedProductReference || openedProductRef.current === sharedProductReference) return;

    let cancelled = false;
    openedProductRef.current = sharedProductReference;

    const openSharedProduct = async () => {
      try {
        const res = await api.getProduct(sharedProductReference);
        if (!cancelled && res.success && res.data?.product) {
          openDeviceModal(res.data.product);
        }
      } catch (error) {
        console.error('Failed to open shared product:', error);
      }
    };

    openSharedProduct();
    return () => {
      cancelled = true;
    };
  }, [sharedProductReference, openDeviceModal]);

  const handleFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchCatalog(1);
  };

  const handleResetFilters = () => {
    setKeyword('');
    setSelectedCategory('');
    setSelectedBrand('');
    setMinPrice('');
    setMaxPrice('');
    setSort('all');
    router.push('/shop');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Shop Catalog</h1>
        <p className="text-slate-500 text-sm mt-1">
          Showing {totalCount} authentic products and verified listings
        </p>
      </div>

      {/* Category Filter Pills with Brand Color */}
      <div className="mb-8 overflow-x-auto no-scrollbar pb-1">
        <div className="flex items-center justify-start sm:justify-center gap-2 min-w-max px-1">
          <button
            onClick={() => setSelectedCategory('')}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all shadow-2xs cursor-pointer ${
              !selectedCategory || selectedCategory.toLowerCase() === 'all'
                ? 'bg-[#06392f] text-white shadow-xs ring-2 ring-[#06392f]/20'
                : 'bg-white text-slate-600 hover:text-[#06392f] hover:bg-[#e8f5f1]/60 border border-slate-200/90 hover:border-[#06392f]/30'
            }`}
          >
            All
          </button>
          {categoryList.map((c) => {
            const isSelected = selectedCategory.toLowerCase() === c.toLowerCase();
            return (
              <button
                key={c}
                onClick={() => {
                  setSelectedCategory(c);
                  router.push(`/shop?category=${encodeURIComponent(c)}`);
                }}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all shadow-2xs cursor-pointer ${
                  isSelected
                    ? 'bg-[#06392f] text-white shadow-xs ring-2 ring-[#06392f]/20'
                    : 'bg-white text-slate-600 hover:text-[#06392f] hover:bg-[#e8f5f1]/60 border border-slate-200/90 hover:border-[#06392f]/30'
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filter Sidebar */}
        <aside className="lg:col-span-1 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs h-fit space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <button
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="font-bold text-slate-900 text-sm flex items-center gap-2 lg:cursor-auto lg:pointer-events-none"
            >
              <SlidersHorizontal className="w-4 h-4 text-[#06392f]" /> Filters
              {(selectedCategory || selectedBrand || keyword || minPrice || maxPrice) && (
                <span className="w-2 h-2 rounded-full bg-[#06392f]"></span>
              )}
              <span className="lg:hidden text-xs font-normal text-slate-500 ml-1">
                {showMobileFilters ? '(Hide)' : '(Show)'}
              </span>
            </button>
            <button
              onClick={handleResetFilters}
              className="text-xs text-slate-400 hover:text-[#06392f] flex items-center gap-1 transition cursor-pointer font-medium"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>

          <form onSubmit={handleFilterSubmit} className={`space-y-6 ${showMobileFilters ? 'block' : 'hidden lg:block'}`}>
            {/* Category */}
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-2">Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#06392f] focus:ring-1 focus:ring-[#06392f]"
              >
                <option value="">All</option>
                {categoryList.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Search */}
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-2">Search Keyword</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Keyword..."
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#06392f] focus:ring-1 focus:ring-[#06392f]"
                />
                <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {/* Brands */}
            {brandList.length > 0 && (
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-2">Brand</label>
                <select
                  value={selectedBrand}
                  onChange={(e) => setSelectedBrand(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#06392f] focus:ring-1 focus:ring-[#06392f] capitalize"
                >
                  <option value="">All Brands</option>
                  {brandList.map((brandName) => (
                    <option key={brandName} value={brandName} className="capitalize">
                      {brandName}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Price Range */}
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-2">Price Range (₦)</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#06392f] focus:ring-1 focus:ring-[#06392f]"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#06392f] focus:ring-1 focus:ring-[#06392f]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-[#06392f] hover:bg-[#03231d] text-white text-xs font-semibold py-2.5 rounded-xl transition shadow-xs cursor-pointer"
            >
              Apply Filters
            </button>
          </form>
        </aside>

        {/* Product Grid & Sorting */}
        <main className="lg:col-span-3 space-y-6">
          {/* Active Filter Chips */}
          {(selectedCategory || selectedBrand || keyword || minPrice || maxPrice) && (
            <div className="flex flex-wrap items-center gap-2 bg-[#f4faf7] border border-[#d2ece2] p-3 rounded-2xl">
              <span className="text-xs font-semibold text-[#06392f]">Active:</span>
              {selectedCategory && selectedCategory.toLowerCase() !== 'all' && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[#06392f] text-white shadow-2xs">
                  Category: {selectedCategory}
                  <button onClick={() => setSelectedCategory('')} className="hover:opacity-75 font-bold cursor-pointer" aria-label="Remove category filter">×</button>
                </span>
              )}
              {selectedBrand && selectedBrand.toLowerCase() !== 'all' && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[#06392f] text-white shadow-2xs">
                  Brand: {selectedBrand}
                  <button onClick={() => setSelectedBrand('')} className="hover:opacity-75 font-bold cursor-pointer" aria-label="Remove brand filter">×</button>
                </span>
              )}
              {keyword && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[#06392f] text-white shadow-2xs">
                  Keyword: {keyword}
                  <button onClick={() => setKeyword('')} className="hover:opacity-75 font-bold cursor-pointer" aria-label="Remove keyword filter">×</button>
                </span>
              )}
              {(minPrice || maxPrice) && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[#06392f] text-white shadow-2xs">
                  ₦{minPrice || 0} - ₦{maxPrice || '∞'}
                  <button onClick={() => { setMinPrice(''); setMaxPrice(''); }} className="hover:opacity-75 font-bold cursor-pointer" aria-label="Remove price filter">×</button>
                </span>
              )}
              <button
                onClick={handleResetFilters}
                className="text-xs text-[#06392f] hover:underline font-bold ml-auto cursor-pointer"
              >
                Clear All
              </button>
            </div>
          )}

          {/* Top Filter & Count Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xs">
            <span className="text-xs text-slate-500 font-medium">
              Showing <span className="font-semibold text-slate-800">{totalCount > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}</span>–<span className="font-semibold text-slate-800">{Math.min(currentPage * itemsPerPage, totalCount)}</span> of <span className="font-semibold text-slate-800">{totalCount}</span> products
            </span>

            <div className="flex items-center gap-3 flex-wrap justify-end">
              <div className="flex items-center gap-1.5">
                <span className="text-xs text-slate-500 font-medium">Per page:</span>
                <select
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="bg-[#e8f5f1] border border-[#a7f3d0] text-[#06392f] rounded-xl px-2.5 py-1 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#06392f]/20 focus:border-[#06392f] transition shadow-2xs hover:bg-[#d8ede5] cursor-pointer"
                >
                  <option value={12}>12</option>
                  <option value={24}>24</option>
                  <option value={36}>36</option>
                  <option value={1000}>All</option>
                </select>
              </div>

              <div className="h-4 w-px bg-slate-200 hidden sm:block"></div>

              <div className="flex items-center gap-2">
                <label className="text-xs font-bold text-[#06392f] flex items-center gap-1.5">
                  <ArrowUpDown className="w-3.5 h-3.5 text-[#06392f]" />
                  Sort by:
                </label>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="bg-[#e8f5f1] border border-[#a7f3d0] text-[#06392f] rounded-xl px-3 py-1.5 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#06392f]/20 focus:border-[#06392f] transition shadow-2xs hover:bg-[#d8ede5] cursor-pointer"
                >
                  <option value="all">All</option>
                  <option value="desc">Newest First</option>
                  <option value="asc">Oldest First</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 py-12">
              {[...Array(6)].map((_, i) => (
                <div key={`skel-${i}`} className="bg-white rounded-2xl p-4 border border-slate-200 animate-pulse h-80" />
              ))}
            </div>
          ) : paginatedProducts.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80">
              <h3 className="text-base font-bold text-slate-800">No products found</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                We could not find any items matching your selected criteria. Try adjusting or resetting the filters.
              </p>
              <button
                onClick={handleResetFilters}
                className="mt-4 px-4 py-2 bg-[#06392f] hover:bg-[#03231d] text-white text-xs font-semibold rounded-xl transition cursor-pointer"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6">
              {paginatedProducts.map((product) => (
                <ProductCard key={product.reference || `prod-${product.id}`} product={product} />
              ))}
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-slate-200/80">
              <p className="text-xs text-slate-500 font-medium">
                Page <span className="font-bold text-slate-800">{currentPage}</span> of{' '}
                <span className="font-bold text-slate-800">{totalPages}</span> ({totalCount} total products)
              </p>

              <div className="flex items-center gap-1.5 flex-wrap justify-center">
                <button
                  disabled={currentPage <= 1}
                  onClick={() => handlePageChange(currentPage - 1)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 disabled:opacity-40 disabled:cursor-not-allowed transition shadow-2xs cursor-pointer"
                  aria-label="Previous Page"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Previous</span>
                </button>

                {pageNumbers.map((p, idx) => {
                  if (typeof p === 'string') {
                    return (
                      <span key={`ellipsis-${idx}`} className="px-2 text-xs text-slate-400">
                        ...
                      </span>
                    );
                  }
                  const isCurrent = p === currentPage;
                  return (
                    <button
                      key={`page-${p}`}
                      onClick={() => handlePageChange(p)}
                      className={`w-8 h-8 rounded-xl text-xs font-bold transition flex items-center justify-center cursor-pointer ${
                        isCurrent
                          ? 'bg-[#06392f] text-white shadow-2xs font-extrabold'
                          : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}

                <button
                  disabled={currentPage >= totalPages}
                  onClick={() => handlePageChange(currentPage + 1)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 disabled:opacity-40 disabled:cursor-not-allowed transition shadow-2xs cursor-pointer"
                  aria-label="Next Page"
                >
                  <span className="hidden sm:inline">Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="hidden sm:flex items-center gap-2">
                <span className="text-xs text-slate-500 font-medium">Jump to:</span>
                <select
                  value={currentPage}
                  onChange={(e) => handlePageChange(Number(e.target.value))}
                  className="bg-[#e8f5f1] border border-[#a7f3d0] text-[#06392f] rounded-xl px-2.5 py-1 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#06392f]/20 focus:border-[#06392f] transition shadow-2xs hover:bg-[#d8ede5] cursor-pointer"
                >
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <option key={`jump-${p}`} value={p}>
                      Page {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-slate-500">Loading catalog...</div>}>
      <ShopContent />
    </Suspense>
  );
}
