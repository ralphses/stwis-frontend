'use client';

import React, { useState, useEffect, useRef } from 'react';
import { X, Package, Image as ImageIcon, Save, Check, UploadCloud, Link2, Trash2, Star, Plus, Flame } from 'lucide-react';
import { Product } from '@/types';
import { getCategoryName, getSpecificationsFormValue } from '@/lib/products';
import { compressImage } from '@/lib/storage';
import { isSafeHttpsUrl } from '@/lib/security';

export interface ProductFormData {
  id?: number;
  reference?: string;
  title: string;
  category: string;
  price: number;
  original_price?: number;
  quantity: number;
  grade: string;
  specifications: string;
  description: string;
  included_items: string;
  main_image_url: string;
  images: string[];
  featured: boolean;
  is_deal?: boolean;
}

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: ProductFormData) => void | Promise<void>;
  initialData?: Product | null;
  featuredCount?: number;
}

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
  featuredCount,
}) => {
  const isEditing = Boolean(initialData);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Phones');
  const [price, setPrice] = useState<number>(0);
  const [originalPrice, setOriginalPrice] = useState<number | undefined>(undefined);
  const [quantity, setQuantity] = useState<number>(10);
  const [grade, setGrade] = useState('Grade A');
  const [specifications, setSpecifications] = useState('');
  const [description, setDescription] = useState('');
  const [includedItems, setIncludedItems] = useState('');
  
  // Multiple images & cover image state
  const [images, setImages] = useState<string[]>([]);
  const [coverIndex, setCoverIndex] = useState<number>(0);
  const [urlInput, setUrlInput] = useState('');
  const [imageMode, setImageMode] = useState<'upload' | 'url'>('upload');
  const [isDragging, setIsDragging] = useState(false);
  const [featured, setFeatured] = useState(false);
  const [isDeal, setIsDeal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setIsSubmitting(false);
    setSubmitError('');
    if (initialData) {
      setTitle(initialData.title || '');
      setCategory(getCategoryName(initialData));
      const priceVal = typeof initialData.price === 'string' ? parseFloat(initialData.price) : Number(initialData.price);
      setPrice(priceVal || 0);
      const rawOrig = (initialData as any).original_price || (initialData as any).minimum_bidding;
      setOriginalPrice(rawOrig ? Number(rawOrig) : undefined);
      setQuantity(initialData.quantity ?? 10);
      const persistedGrade = (initialData as any).grade || (initialData as any).condition || initialData.state;
      setGrade(persistedGrade || 'Grade A');
      setSpecifications(getSpecificationsFormValue(initialData.specifications));
      setDescription(initialData.description || '');
      setIncludedItems(initialData.included_items || '');

      // Collect existing images
      const initialImages: string[] = [];
      if (initialData.main_image_url) {
        initialImages.push(initialData.main_image_url);
      }
      const rawOthers = (initialData as any).other_images || initialData.images;
      if (Array.isArray(rawOthers)) {
        rawOthers.forEach((img: any) => {
          const url = typeof img === 'string' ? img : img?.image_url;
          if (url && !initialImages.includes(url)) {
            initialImages.push(url);
          }
        });
      }
      setImages(initialImages);
      setCoverIndex(0);
      setUrlInput('');
      setFeatured(Boolean(initialData.featured));
      setIsDeal(Boolean((initialData as any).is_deal || (initialData as any).bidding));
    } else {
      // Defaults for new product
      setTitle('');
      setCategory('Phones');
      setPrice(0);
      setOriginalPrice(undefined);
      setQuantity(10);
      setGrade('Grade A');
      setSpecifications('');
      setDescription('');
      setIncludedItems('');
      setImages([]);
      setCoverIndex(0);
      setUrlInput('');
      setImageMode('upload');
      setFeatured(false);
      setIsDeal(false);
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  // Handle multiple file upload with client-side compression and per-file fallback
  const handleFilesSelect = async (files: FileList | File[]) => {
    const validFiles = Array.from(files)
      .filter((file) => file.type.startsWith('image/') && file.type !== 'image/svg+xml')
      .filter((file) => file.size <= 5 * 1024 * 1024)
      .slice(0, Math.max(0, 10 - images.length));

    if (validFiles.length === 0) return;

    const urls: string[] = [];
    for (const file of validFiles) {
      try {
        const compressed = await compressImage(file);
        if (compressed) urls.push(compressed);
      } catch {
        // Do not fall back to an unbounded, unvalidated data URL.
      }
    }

    if (urls.length > 0) {
      setImages((prev) => [...prev, ...urls]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFilesSelect(files);
    }
    // Reset file input value so selecting the same or additional images immediately works
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) handleFilesSelect(files);
  };

  // Add URL(s)
  const handleAddUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    const splitUrls = trimmed.split(/[\n,]+/).map((u) => u.trim()).filter(Boolean);
    const safeUrls = splitUrls.filter((url) => isSafeHttpsUrl(url));
    if (safeUrls.length > 0) {
      setImages((prev) => [...prev, ...safeUrls].slice(0, 10));
      setUrlInput('');
    }
  };

  // Remove single image
  const handleRemoveImage = (indexToRemove: number) => {
    setImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
    if (coverIndex === indexToRemove) {
      setCoverIndex(0);
    } else if (coverIndex > indexToRemove) {
      setCoverIndex((prev) => prev - 1);
    }
  };

  // Set image as cover
  const handleSetCover = (index: number) => {
    setCoverIndex(index);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!title.trim() || price <= 0) return;
    if (!description.trim() || !includedItems.trim()) {
      setSubmitError('About this product and What\'s Included are required.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');
    const chosenCover = images[coverIndex] || images[0] || '';

    try {
      await onSave({
        id: initialData?.id,
        reference: initialData?.reference,
        title: title.trim(),
        category,
        price,
        original_price: originalPrice,
        quantity,
        grade,
        specifications: specifications.trim(),
        description: description.trim(),
        included_items: includedItems.trim(),
        main_image_url: chosenCover.trim(),
        images,
        featured,
        is_deal: isDeal,
      });

      onClose();
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Unable to save this product.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-2xl shadow-2xl border border-slate-100 overflow-hidden max-h-[94vh] sm:max-h-[90vh] flex flex-col animate-in slide-in-from-bottom sm:slide-in-from-bottom-0 sm:zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Grab Handle */}
        <div className="w-12 h-1 bg-slate-300 rounded-full mx-auto mt-2.5 mb-1 sm:hidden shrink-0" />

        {/* Modal Top Header */}
        <div className="p-4 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/70 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-[#06392f] flex items-center justify-center font-bold">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                {isEditing ? 'Edit Product Details' : 'Add New Product'}
              </h2>
              <p className="text-xs text-slate-400">
                {isEditing ? 'Update product pricing, stock, images, and details' : 'Publish a new product to the storefront'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-xl transition cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form Body: Scrollable */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 overflow-y-auto space-y-4 sm:space-y-5 flex-1 text-slate-700">
          {submitError && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">{submitError}</div>}
          {/* Product Title */}
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
              Product Name / Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. iPhone 14 Pro, MacBook Air M1"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
            />
          </div>

          {/* Grid: Category & Grade */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#06392f] focus:bg-white transition cursor-pointer"
              >
                <option value="Phones">Phones</option>
                <option value="Laptops">Laptops</option>
                <option value="Desktops">Desktops</option>
                <option value="Accessories">Accessories</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
                UK Used Grade
              </label>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#06392f] focus:bg-white transition cursor-pointer"
              >
                <option value="Grade A">Grade A (Pristine, 90%+ Battery)</option>
                <option value="Grade B+">Grade B+ (Excellent, Minor marks)</option>
                <option value="Grade B">Grade B (Good condition)</option>
                <option value="Brand New">Brand New</option>
              </select>
            </div>
          </div>

          {/* Grid: Price & Stock */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
                Price (₦) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                required
                min={1}
                value={price || ''}
                onChange={(e) => setPrice(Number(e.target.value))}
                placeholder="e.g. 880000"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
                Available Stock / Quantity
              </label>
              <input
                type="number"
                min={0}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                placeholder="10"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
              />
            </div>
          </div>

          {/* Specifications */}
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
              Specifications & Condition Summary
            </label>
            <input
              type="text"
              value={specifications}
              onChange={(e) => setSpecifications(e.target.value)}
              placeholder="e.g. 256GB • Deep Purple • Battery 91% • Tested & Verified"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
            />
          </div>

          {/* Required public product content */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
                About this Product <span className="text-rose-500">*</span>
              </label>
              <textarea
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the product, condition, testing, and key benefits"
                className="w-full resize-y bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
                What&apos;s Included <span className="text-rose-500">*</span>
              </label>
              <textarea
                required
                rows={4}
                value={includedItems}
                onChange={(e) => setIncludedItems(e.target.value)}
                placeholder="e.g. Device, charger, cable, and warranty card"
                className="w-full resize-y bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
              />
            </div>
          </div>

          {/* Product Photos & Cover Image */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Product Photos & Cover Image
                </label>
                <p className="text-[11px] text-slate-400">
                  Upload multiple photos or paste URLs. Select any photo to set it as the cover image.
                </p>
              </div>

              {/* Mode Toggle Pills: Upload vs Link */}
              <div className="flex items-center bg-slate-100 p-0.5 rounded-xl border border-slate-200/80 text-[11px] font-semibold shrink-0">
                <button
                  type="button"
                  onClick={() => setImageMode('upload')}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg transition cursor-pointer ${
                    imageMode === 'upload'
                      ? 'bg-white text-[#06392f] shadow-2xs font-bold'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <UploadCloud className="w-3.5 h-3.5" />
                  <span>Upload Files</span>
                </button>
                <button
                  type="button"
                  onClick={() => setImageMode('url')}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg transition cursor-pointer ${
                    imageMode === 'url'
                      ? 'bg-white text-[#06392f] shadow-2xs font-bold'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Link2 className="w-3.5 h-3.5" />
                  <span>Add URL</span>
                </button>
              </div>
            </div>

            {/* Hidden persistent multi-file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileInputChange}
              className="hidden"
            />

            {/* Input Controls */}
            {imageMode === 'upload' ? (
              <div>
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-5 text-center cursor-pointer transition flex flex-col items-center justify-center ${
                    isDragging
                      ? 'border-emerald-600 bg-emerald-50/60'
                      : 'border-slate-200 bg-slate-50/60 hover:bg-slate-100/70 hover:border-slate-300'
                  }`}
                >
                  <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-[#06392f] flex items-center justify-center mb-2 shadow-2xs">
                    <UploadCloud className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-bold text-slate-800">
                    Click to select multiple photos or drag & drop here
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Select 1 or more images (JPG, PNG, WEBP, SVG up to 5MB each)
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type="url"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddUrl();
                      }
                    }}
                    placeholder="https://example.com/phone.jpg (or comma/line separated)"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
                  />
                  <Link2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
                <button
                  type="button"
                  onClick={handleAddUrl}
                  className="px-4 py-2.5 rounded-xl bg-[#06392f] text-white text-xs font-bold hover:bg-[#042820] transition shadow-2xs flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add URL</span>
                </button>
              </div>
            )}

            {/* Photos Grid & Cover Selector */}
            {images.length > 0 ? (
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-700">
                      Added Photos ({images.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setImageMode('upload');
                        fileInputRef.current?.click();
                      }}
                      className="text-[11px] font-bold text-[#06392f] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" /> Add More
                    </button>
                  </div>
                  <span className="text-[11px] text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200/60 font-semibold flex items-center gap-1">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    Cover: Photo #{coverIndex + 1}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {images.map((url, idx) => {
                    const isCover = idx === coverIndex;
                    return (
                      <div
                        key={`${url}-${idx}`}
                        className={`group relative rounded-2xl border p-1.5 bg-white transition flex flex-col ${
                          isCover
                            ? 'border-[#06392f] ring-2 ring-[#06392f]/20 shadow-xs'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {/* Image Thumbnail */}
                        <div 
                          onClick={() => handleSetCover(idx)}
                          className="w-full h-24 rounded-xl bg-slate-50 overflow-hidden flex items-center justify-center p-1 relative cursor-pointer"
                          title="Click to set as cover image"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={url}
                            alt={`Product photo ${idx + 1}`}
                            className="w-full h-full object-contain"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = '/images/cat_phones.jpg';
                            }}
                          />

                          {/* Cover Badge */}
                          {isCover && (
                            <span className="absolute top-1.5 left-1.5 bg-[#06392f] text-white text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm">
                              <Star className="w-2.5 h-2.5 fill-amber-300 text-amber-300" />
                              Cover
                            </span>
                          )}

                          {/* Remove Button */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemoveImage(idx);
                            }}
                            className="absolute top-1.5 right-1.5 p-1 rounded-lg bg-white/90 hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition shadow-2xs cursor-pointer"
                            title="Remove image"
                            aria-label={`Remove photo ${idx + 1}`}
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>

                        {/* Bottom action: Set as cover button */}
                        <div className="mt-1.5 px-0.5">
                          <button
                            type="button"
                            onClick={() => handleSetCover(idx)}
                            className={`w-full text-center py-1 rounded-lg text-[10px] font-bold transition cursor-pointer ${
                              isCover
                                ? 'bg-emerald-50 text-[#06392f]'
                                : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                            }`}
                          >
                            {isCover ? 'Selected Cover' : 'Set as Cover'}
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  {/* Add More Photos Tile */}
                  <button
                    type="button"
                    onClick={() => {
                      setImageMode('upload');
                      fileInputRef.current?.click();
                    }}
                    className="h-full min-h-[120px] rounded-2xl border-2 border-dashed border-slate-300 hover:border-[#06392f] hover:bg-emerald-50/40 p-3 flex flex-col items-center justify-center text-slate-500 hover:text-[#06392f] transition cursor-pointer group"
                  >
                    <div className="w-8 h-8 rounded-xl bg-slate-100 group-hover:bg-emerald-100 text-slate-500 group-hover:text-[#06392f] flex items-center justify-center mb-1.5 transition">
                      <Plus className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-bold text-slate-700 group-hover:text-[#06392f]">Add More</span>
                    <span className="text-[10px] text-slate-400">Click to upload</span>
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-[11px] text-slate-400 text-center py-2 bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
                No images added yet. Upload files or paste a link above.
              </p>
            )}
          </div>

          {/* Hot Deal / Special Offer Toggle */}
          <div className="bg-rose-50/60 border border-rose-200/80 rounded-2xl p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#de2b20] text-white flex items-center gap-1">
                    <Flame className="w-2.5 h-2.5" />
                    DEAL
                  </span>
                  <p className="text-xs font-bold text-rose-950">Special Hot Deal / Offer</p>
                </div>
                <p className="text-[11px] text-rose-800/80 mt-0.5">
                  Displays in the Deals tab and badges the item with a discount tag in Shop.
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={isDeal}
                  onChange={(e) => setIsDeal(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#de2b20]"></div>
              </label>
            </div>

            {isDeal && (
              <div className="pt-2 border-t border-rose-200/60">
                <label className="block text-[11px] font-bold text-rose-900 uppercase tracking-wider mb-1">
                  Original / Slash Price (₦) <span className="text-slate-400 font-normal">(Optional strike-through price)</span>
                </label>
                <input
                  type="number"
                  min={price || 1}
                  value={originalPrice ?? ''}
                  onChange={(e) => setOriginalPrice(e.target.value ? Number(e.target.value) : undefined)}
                  placeholder={`e.g. ${price ? Math.round(price * 1.15) : 950000}`}
                  className="w-full bg-white border border-rose-200 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#de2b20] transition"
                />
              </div>
            )}
          </div>

          {/* Featured Checkbox (Max 4 limit) */}
          <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-2xl p-3.5 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <p className="text-xs font-bold text-emerald-950">Promote as Featured Product</p>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-200/70 text-[#06392f]">
                  {featuredCount !== undefined ? `${featuredCount}/4 Active` : 'Max 4'}
                </span>
              </div>
              <p className="text-[11px] text-emerald-800/80 mt-0.5">
                Highlight this item on the storefront homepage under Featured Products (strictly up to 4 at a time).
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#06392f]"></div>
            </label>
          </div>

          {/* Form Actions Footer */}
          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-[#06392f] hover:bg-[#042820] transition shadow-xs flex items-center gap-1.5 ${
                isSubmitting ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'
              }`}
            >
              <Save className="w-4 h-4" />
              <span>{isSubmitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Product'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
