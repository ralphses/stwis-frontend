'use client';

import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Category, SubCategory } from '@/types';
import { 
  Layers, 
  Plus, 
  Trash2, 
  FolderPlus, 
  ChevronRight, 
  Sparkles, 
  Search, 
  RefreshCw,
  FolderTree,
  Tag,
  AlertCircle
} from 'lucide-react';

interface CategoriesSettingsTabProps {
  showToast: (msg: string) => void;
}

export const CategoriesSettingsTab: React.FC<CategoriesSettingsTabProps> = ({ showToast }) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Add Category Form State
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  const [categoryName, setCategoryName] = useState('');
  const [categoryDescription, setCategoryDescription] = useState('');
  const [initialSubcategories, setInitialSubcategories] = useState('');
  const [submittingCategory, setSubmittingCategory] = useState(false);

  // Add Subcategory under existing category State
  const [selectedCategoryForSub, setSelectedCategoryForSub] = useState<Category | null>(null);
  const [subcategoryName, setSubcategoryName] = useState('');
  const [subcategoryDescription, setSubcategoryDescription] = useState('');
  const [submittingSubcategory, setSubmittingSubcategory] = useState(false);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await api.getAdminCategories();
      if (res.success && res.data && Array.isArray(res.data.categories)) {
        setCategories(res.data.categories);
      }
    } catch (err) {
      console.warn('Failed to fetch categories:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryName.trim()) return;

    setSubmittingCategory(true);
    try {
      const res = await api.createAdminCategory({
        name: categoryName.trim(),
        description: categoryDescription.trim() || undefined,
        subcategories: initialSubcategories.trim() || undefined,
      });

      if (res.success) {
        showToast(`Category "${categoryName}" created successfully!`);
        setCategoryName('');
        setCategoryDescription('');
        setInitialSubcategories('');
        setShowAddCategoryModal(false);
        fetchCategories();
      } else {
        alert(res.message || 'Failed to create category');
      }
    } catch (err) {
      console.error(err);
      alert('An error occurred while creating category');
    } finally {
      setSubmittingCategory(false);
    }
  };

  const handleCreateSubcategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCategoryForSub || !subcategoryName.trim()) return;

    setSubmittingSubcategory(true);
    try {
      const res = await api.createAdminSubcategory({
        category_id: selectedCategoryForSub.id || selectedCategoryForSub.reference,
        name: subcategoryName.trim(),
        description: subcategoryDescription.trim() || undefined,
      });

      if (res.success) {
        showToast(`Subcategory "${subcategoryName}" added under ${selectedCategoryForSub.name}!`);
        setSubcategoryName('');
        setSubcategoryDescription('');
        setSelectedCategoryForSub(null);
        fetchCategories();
      } else {
        alert(res.message || 'Failed to add subcategory');
      }
    } catch (err) {
      console.error(err);
      alert('An error occurred while adding subcategory');
    } finally {
      setSubmittingSubcategory(false);
    }
  };

  const handleDeleteCategory = async (cat: Category) => {
    if (!window.confirm(`Are you sure you want to delete category "${cat.name}" and all its subcategories?`)) {
      return;
    }

    try {
      const res = await api.deleteAdminCategory(cat.reference || cat.id);
      if (res.success) {
        showToast(`Category "${cat.name}" deleted.`);
        setCategories((prev) => prev.filter((c) => c.id !== cat.id && c.reference !== cat.reference));
      } else {
        alert(res.message || 'Failed to delete category');
      }
    } catch (err) {
      console.error(err);
      alert('Error deleting category');
    }
  };

  const handleDeleteSubcategory = async (cat: Category, sub: SubCategory) => {
    if (!window.confirm(`Delete subcategory "${sub.name}" from ${cat.name}?`)) {
      return;
    }

    try {
      const res = await api.deleteAdminSubcategory(sub.reference || sub.id);
      if (res.success) {
        showToast(`Subcategory "${sub.name}" deleted.`);
        fetchCategories();
      } else {
        alert(res.message || 'Failed to delete subcategory');
      }
    } catch (err) {
      console.error(err);
      alert('Error deleting subcategory');
    }
  };

  const filteredCategories = categories.filter((c) => {
    const q = searchQuery.toLowerCase();
    const matchCat = c.name?.toLowerCase().includes(q) || c.description?.toLowerCase().includes(q);
    const matchSub = c.sub_categories?.some((s) => s.name?.toLowerCase().includes(q));
    return matchCat || matchSub;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Banner & Action */}
      <div className="bg-linear-to-r from-[#06392f] via-emerald-950 to-[#06392f] rounded-3xl p-6 text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-black tracking-tight">Categories & Subcategories Management</h2>
          <p className="text-xs text-emerald-200/80 max-w-xl mt-1">
            Manually organize device taxonomy. Create categories (e.g. <strong>Phone</strong>) and define subcategories (e.g. <strong>Android</strong>, <strong>iPhone</strong>) to power storefront browsing and product inventory.
          </p>
        </div>

        <button
          onClick={() => setShowAddCategoryModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white text-[#06392f] hover:bg-emerald-50 text-xs font-bold transition shadow-xs cursor-pointer shrink-0"
        >
          <FolderPlus className="w-4 h-4 text-emerald-700" />
          <span>Add New Category</span>
        </button>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs flex items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search categories (e.g. Phone, Laptops) or subcategories (e.g. Android)..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
          />
        </div>
        <button
          onClick={() => fetchCategories()}
          disabled={loading}
          className="p-2 sm:px-3 sm:py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200 transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          title="Refresh Categories"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>

      {/* Categories Cards Grid */}
      {loading ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-2xs">
          <RefreshCw className="w-8 h-8 text-emerald-800 animate-spin mx-auto mb-3" />
          <p className="text-xs text-slate-500 font-medium">Loading catalog taxonomy...</p>
        </div>
      ) : filteredCategories.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-2xs">
          <FolderTree className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-800">No Categories Found</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            {searchQuery ? `No categories match "${searchQuery}".` : 'Start by clicking "Add New Category" above.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredCategories.map((cat) => {
            const subCount = cat.sub_categories?.length || 0;
            return (
              <div
                key={cat.id || cat.reference}
                className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs p-5 hover:border-emerald-300 transition flex flex-col justify-between"
              >
                <div>
                  {/* Category Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-[#06392f] flex items-center justify-center font-black text-sm">
                        <Tag className="w-5 h-5 text-[#06392f]" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-slate-900 text-sm sm:text-base capitalize">
                            {cat.name}
                          </h3>
                          <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-slate-100 text-slate-600 border border-slate-200">
                            {cat.products_count ?? 0} devices
                          </span>
                        </div>
                        {cat.description && (
                          <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                            {cat.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => handleDeleteCategory(cat)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer"
                      title="Delete Category"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Subcategories Section */}
                  <div className="mt-4 pt-3.5 border-t border-slate-100">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        Subcategories ({subCount})
                      </span>
                      <button
                        onClick={() => setSelectedCategoryForSub(cat)}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#06392f] hover:text-emerald-700 hover:underline cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add Subcategory</span>
                      </button>
                    </div>

                    {subCount === 0 ? (
                      <div className="p-3 bg-slate-50 rounded-2xl text-center text-xs text-slate-400 italic">
                        No subcategories yet. Click &quot;Add Subcategory&quot; to add one.
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {cat.sub_categories?.map((sub) => (
                          <span
                            key={sub.id || sub.reference}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-900 border border-emerald-200/70 group"
                          >
                            <span>{sub.name}</span>
                            <button
                              onClick={() => handleDeleteSubcategory(cat, sub)}
                              className="text-emerald-600 hover:text-rose-600 opacity-60 group-hover:opacity-100 transition cursor-pointer"
                              title={`Delete ${sub.name}`}
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal: Add New Category */}
      {showAddCategoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div 
            className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-[#06392f] flex items-center justify-center">
                  <FolderPlus className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 text-base">Add New Product Category</h3>
              </div>
              <button
                onClick={() => setShowAddCategoryModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateCategory} className="space-y-4 text-xs sm:text-sm">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Category Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  placeholder="e.g. Phone, Laptops, Audio"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-slate-900 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Description
                </label>
                <input
                  type="text"
                  value={categoryDescription}
                  onChange={(e) => setCategoryDescription(e.target.value)}
                  placeholder="e.g. Smart devices, 5G smartphones, and cell phones"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-slate-900 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Initial Subcategories (comma-separated)
                </label>
                <input
                  type="text"
                  value={initialSubcategories}
                  onChange={(e) => setInitialSubcategories(e.target.value)}
                  placeholder="e.g. Android, iPhone, Refurbished"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-slate-900 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Separate multiple subcategories with commas (e.g. <code>Android, iOS, Gaming</code>).
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddCategoryModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingCategory}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-[#06392f] hover:bg-[#07473b] transition cursor-pointer disabled:opacity-50"
                >
                  {submittingCategory ? 'Saving...' : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Subcategory under existing category */}
      {selectedCategoryForSub && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div 
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Add Subcategory</h3>
                <p className="text-xs text-slate-400">
                  Adding to category: <strong className="text-slate-700">{selectedCategoryForSub.name}</strong>
                </p>
              </div>
              <button
                onClick={() => setSelectedCategoryForSub(null)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSubcategory} className="space-y-4 text-xs sm:text-sm">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Subcategory Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={subcategoryName}
                  onChange={(e) => setSubcategoryName(e.target.value)}
                  placeholder="e.g. Android, MacBook, Flagship"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-slate-900 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Description
                </label>
                <input
                  type="text"
                  value={subcategoryDescription}
                  onChange={(e) => setSubcategoryDescription(e.target.value)}
                  placeholder="Optional description"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-slate-900 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCategoryForSub(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingSubcategory}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-[#06392f] hover:bg-[#07473b] transition cursor-pointer disabled:opacity-50"
                >
                  {submittingSubcategory ? 'Adding...' : 'Add Subcategory'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
