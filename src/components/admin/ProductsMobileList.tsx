'use client';

import React from 'react';
import { Edit2, Trash2, Star, Package, Eye, EyeOff } from 'lucide-react';
import { Product } from '@/types';
import { getCategoryName } from '@/lib/products';
import { ProductShareButton } from '@/components/admin/ProductShareButton';

interface ProductsMobileListProps {
  products: Product[];
  canDelete?: boolean;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
  onToggleFeatured: (product: Product) => void;
}

function formatPrice(price: number | string) {
  const val = typeof price === 'string' ? parseFloat(price) : Number(price);
  return isNaN(val) ? '—' : `₦${val.toLocaleString('en-NG')}`;
}

export const ProductsMobileList: React.FC<ProductsMobileListProps> = ({
  products,
  canDelete = false,
  onEdit,
  onDelete,
  onToggleFeatured,
}) => {
  if (products.length === 0) {
    return (
      <div className="md:hidden flex flex-col items-center justify-center py-16 text-slate-400">
        <Package className="w-10 h-10 mb-3 opacity-30" />
        <p className="text-sm font-medium">No products found</p>
        <p className="text-xs mt-1">Add a new product or adjust filters</p>
      </div>
    );
  }

  return (
    <div className="md:hidden space-y-3">
      {products.map((product) => {
        const inStock = (product.quantity ?? 0) > 0;
        return (
          <div
            key={product.id}
            className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 flex gap-3 items-start"
          >
            {/* Product Thumbnail */}
            <div className="w-14 h-14 rounded-xl bg-slate-200 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
              {product.main_image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={product.main_image_url}
                  alt={product.title}
                  className="w-full h-full object-cover"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                />
              ) : (
                <Package className="w-5 h-5 text-slate-400" />
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <div className="min-w-0">
                  <p className="font-bold text-slate-800 text-sm truncate">{product.title}</p>
                  <p className="text-[10px] text-slate-400 truncate">{product.reference}</p>
                </div>
                {/* Featured Star */}
                <button
                  onClick={() => onToggleFeatured(product)}
                  title={product.featured ? 'Remove from featured' : 'Mark as featured'}
                  className="shrink-0 mt-0.5 cursor-pointer"
                >
                  <Star
                    className={`w-4 h-4 transition ${
                      product.featured ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                    }`}
                  />
                </button>
              </div>

              {/* Price & Stock row */}
              <div className="flex items-center gap-2 mb-2.5">
                <span className="font-extrabold text-[#06392f] text-sm">{formatPrice(product.price)}</span>
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  inStock
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                    : 'bg-red-50 text-red-600 border border-red-200/60'
                }`}>
                  {inStock ? <Eye className="w-2.5 h-2.5" /> : <EyeOff className="w-2.5 h-2.5" />}
                  {inStock ? `${product.quantity} in stock` : 'Out of Stock'}
                </span>
                <span className="text-[10px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                  {getCategoryName(product)}
                </span>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                <ProductShareButton product={product} />
                <button
                  onClick={() => onEdit(product)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-xl text-xs font-semibold text-[#06392f] bg-emerald-50 border border-emerald-200/60 hover:bg-emerald-100 transition cursor-pointer"
                >
                  <Edit2 className="w-3 h-3" />
                  Edit
                </button>
                {canDelete && (
                  <button
                    onClick={() => onDelete(product)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-xl text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200/60 hover:bg-rose-100 transition cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    Delete
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
