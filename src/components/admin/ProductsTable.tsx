'use client';

import React from 'react';
import { Edit2, Trash2, Star, Eye, EyeOff, Package } from 'lucide-react';
import { Product } from '@/types';
import { getCategoryName } from '@/lib/products';
import { ProductShareButton } from '@/components/admin/ProductShareButton';

interface ProductsTableProps {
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

export const ProductsTable: React.FC<ProductsTableProps> = ({
  products,
  canDelete = false,
  onEdit,
  onDelete,
  onToggleFeatured,
}) => {
  if (products.length === 0) {
    return (
      <div className="hidden md:flex flex-col items-center justify-center py-20 text-slate-400">
        <Package className="w-12 h-12 mb-3 opacity-30" />
        <p className="text-sm font-medium">No products found</p>
        <p className="text-xs mt-1">Add a new product or adjust your filters</p>
      </div>
    );
  }

  return (
    <div className="hidden md:block overflow-x-auto">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-200">
            <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Product</th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Price</th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Stock</th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Category</th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Featured</th>
            <th className="text-right py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wide">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {products.map((product) => {
            const inStock = (product.quantity ?? 0) > 0;
            return (
              <tr
                key={product.id}
                className="hover:bg-slate-50/70 transition group"
              >
                {/* Product Info */}
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                      {product.main_image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={product.main_image_url}
                          alt={product.title}
                          className="w-full h-full object-cover"
                          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                        />
                      ) : (
                        <Package className="w-4 h-4 text-slate-400" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800 text-xs truncate max-w-[180px]">{product.title}</p>
                      <p className="text-[10px] text-slate-400 truncate max-w-[180px]">{product.reference}</p>
                    </div>
                  </div>
                </td>

                {/* Price */}
                <td className="py-3 px-4">
                  <span className="font-bold text-slate-800 text-xs">{formatPrice(product.price)}</span>
                </td>

                {/* Stock */}
                <td className="py-3 px-4">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      inStock
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                        : 'bg-red-50 text-red-600 border border-red-200/60'
                    }`}
                  >
                    {inStock ? (
                      <Eye className="w-2.5 h-2.5" />
                    ) : (
                      <EyeOff className="w-2.5 h-2.5" />
                    )}
                    {inStock ? `${product.quantity} in stock` : 'Out of Stock'}
                  </span>
                </td>

                {/* Category */}
                <td className="py-3 px-4">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200/80">
                    {getCategoryName(product)}
                  </span>
                </td>

                {/* Featured Toggle */}
                <td className="py-3 px-4">
                  <button
                    onClick={() => onToggleFeatured(product)}
                    title={product.featured ? 'Remove from featured' : 'Mark as featured'}
                    className="cursor-pointer"
                  >
                    <Star
                      className={`w-4 h-4 transition ${
                        product.featured
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-300 hover:text-amber-400'
                      }`}
                    />
                  </button>
                </td>

                {/* Actions */}
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2 justify-end opacity-0 group-hover:opacity-100 transition">
                    <ProductShareButton product={product} compact />
                    <button
                      onClick={() => onEdit(product)}
                      title="Edit product"
                      className="p-1.5 rounded-lg text-slate-500 hover:text-[#06392f] hover:bg-emerald-50 border border-transparent hover:border-emerald-200/60 transition cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    {canDelete && (
                      <button
                        onClick={() => onDelete(product)}
                        title="Delete product"
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200/60 transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
