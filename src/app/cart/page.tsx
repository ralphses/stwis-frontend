'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { ShoppingBag, Trash2, ArrowRight, Tag, ShieldCheck, ArrowLeft, LogIn } from 'lucide-react';

export default function CartPage() {
  const router = useRouter();
  const { isAuthenticated, openAuthModal } = useAuth();
  const { cartItems, cartTotal, updateQuantity, removeFromCart, clearCart } = useCart();
  const [couponCode, setCouponCode] = useState('');
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponMessage, setCouponMessage] = useState('');
  const [couponError, setCouponError] = useState('');
  const [stockMessage, setStockMessage] = useState('');

  const handleQuantityChange = async (productReference: string, quantity: number, available?: number) => {
    setStockMessage('');
    const updated = await updateQuantity(productReference, quantity);
    if (!updated) {
      setStockMessage(available !== undefined
        ? `Only ${available} unit${available === 1 ? '' : 's'} available for this product.`
        : 'The requested quantity is not available.');
    }
  };

  const handleProceedCheckout = () => {
    const stockIssue = cartItems.find((item) => {
      const stock = Number(item.product?.quantity);
      return !Number.isFinite(stock) || stock <= 0 || item.quantity > stock;
    });
    if (stockIssue) {
      const stock = Number(stockIssue.product?.quantity);
      setStockMessage(!Number.isFinite(stock) || stock <= 0
        ? `${stockIssue.product.title} is out of stock. Remove it before checkout.`
        : `Only ${stock} unit${stock === 1 ? '' : 's'} of ${stockIssue.product.title} are available. Adjust the quantity before checkout.`);
      return;
    }
    if (!isAuthenticated) {
      openAuthModal('signin');
      return;
    }
    router.push('/checkout');
  };

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode) return;
    setCouponError('');
    setCouponMessage('');

    try {
      const res = await api.applyCoupon(couponCode);
      if (res.success && res.data) {
        setCouponDiscount(res.data.discount_percentage || 5);
        setCouponMessage(`Coupon applied! ${res.data.discount_percentage}% discount granted.`);
      } else {
        setCouponError(res.message || 'Invalid coupon code');
      }
    } catch {
      setCouponError('Could not validate coupon');
    }
  };

  const discountAmount = (cartTotal * couponDiscount) / 100;
  const finalTotal = Math.max(0, cartTotal - discountAmount);

  if (cartItems.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-20 h-20 bg-[#06392f]/10 text-[#06392f] rounded-3xl mx-auto flex items-center justify-center shadow-inner">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-slate-900">Your Cart is Empty</h2>
          <p className="text-slate-500 text-sm max-w-sm mx-auto">
            Looks like you haven&apos;t added any tech items or gadgets to your cart yet.
          </p>
        </div>
        <div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 bg-[#06392f] hover:bg-[#03241e] text-white font-semibold px-6 py-3 rounded-xl transition text-sm shadow-sm"
          >
            Explore Catalog <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Shopping Cart</h1>
          <p className="text-slate-500 text-sm mt-1">Review your selected items before checking out</p>
        </div>
        <button
          onClick={() => clearCart()}
          className="text-xs text-red-600 hover:text-red-700 font-semibold flex items-center gap-1 transition"
        >
          <Trash2 className="w-3.5 h-3.5" /> Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Cart Items Table */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200/80 shadow-xs divide-y divide-slate-100 overflow-hidden">
          {cartItems.map((item) => {
            const product = item.product;
            const price = typeof product.price === 'string' ? parseFloat(product.price) : product.price;

            return (
              <div key={product.reference} className="p-6 flex flex-col sm:flex-row items-center gap-6">
                {/* Image */}
                <div className="w-20 h-20 bg-slate-50 rounded-2xl overflow-hidden shrink-0 border border-slate-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={product.main_image_url || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&q=80'}
                    alt={product.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0 space-y-1">
                  <Link href={`/shop/${product.reference}`}>
                    <h3 className="text-sm font-bold text-slate-900 hover:text-[#06392f] transition truncate">
                      {product.title}
                    </h3>
                  </Link>
                  <p className={`text-xs font-semibold ${Number(product.quantity) > 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                    {Number.isFinite(Number(product.quantity)) && Number(product.quantity) > 0 ? `${product.quantity} in stock` : 'Out of stock'}
                  </p>
                  <p className="text-xs text-slate-400">
                    Unit Price: <span className="font-semibold text-slate-700">₦{price.toLocaleString('en-NG')}</span>
                  </p>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 overflow-hidden">
                  <button
                    onClick={() => handleQuantityChange(product.reference, item.quantity - 1, product.quantity)}
                    className="px-3 py-1.5 text-slate-600 hover:bg-slate-200 text-sm font-bold"
                  >
                    -
                  </button>
                  <span className="px-3 py-1 text-xs font-bold text-slate-900">{item.quantity}</span>
                  <button
                    onClick={() => handleQuantityChange(product.reference, item.quantity + 1, product.quantity)}
                    disabled={!Number.isFinite(Number(product.quantity)) || Number(product.quantity) <= 0 || item.quantity >= Number(product.quantity)}
                    title={typeof product.quantity === 'number' && item.quantity >= product.quantity ? `Only ${product.quantity} available` : 'Increase quantity'}
                    className="px-3 py-1.5 text-slate-600 hover:bg-slate-200 text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    +
                  </button>
                </div>
                {(!Number.isFinite(Number(product.quantity)) || Number(product.quantity) <= 0) ? (
                  <span className="text-[11px] text-rose-700 font-semibold whitespace-nowrap">Out of stock</span>
                ) : item.quantity >= Number(product.quantity) && (
                  <span className="text-[11px] text-amber-700 font-semibold whitespace-nowrap">
                    Max available: {product.quantity}
                  </span>
                )}

                {/* Subtotal */}
                <div className="text-right sm:min-w-[100px]">
                  <span className="text-xs text-slate-400 block font-medium">Subtotal</span>
                  <span className="text-sm font-black text-slate-900">
                    ₦{item.subtotal.toLocaleString('en-NG', { minimumFractionDigits: 2 })}
                  </span>
                </div>

                {/* Remove */}
                <button
                  onClick={() => removeFromCart(product.reference)}
                  className="p-2 text-slate-400 hover:text-red-600 transition"
                  title="Remove Item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>

        {stockMessage && (
          <p className="lg:col-span-8 -mt-6 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-4 py-3">
            {stockMessage}
          </p>
        )}

        {/* Order Summary & Checkout Card */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-6">
          <h3 className="text-base font-bold text-slate-900 pb-3 border-b border-slate-100">
            Order Summary
          </h3>

          <div className="space-y-3 text-xs text-slate-600">
            <div className="flex justify-between">
              <span>Items Total</span>
              <span className="font-bold text-slate-900">
                ₦{cartTotal.toLocaleString('en-NG', { minimumFractionDigits: 2 })}
              </span>
            </div>
            {couponDiscount > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>Discount ({couponDiscount}%)</span>
                <span>-₦{discountAmount.toLocaleString('en-NG', { minimumFractionDigits: 2 })}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Shipping</span>
              <span className="text-slate-400">Calculated at checkout</span>
            </div>
            <div className="pt-3 border-t border-slate-100 flex justify-between text-base font-black text-slate-900">
              <span>Total</span>
              <span className="text-[#06392f]">
                ₦{finalTotal.toLocaleString('en-NG', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          {/* Coupon Input */}
          <form onSubmit={handleApplyCoupon} className="space-y-2 pt-2">
            <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
              <Tag className="w-3.5 h-3.5 text-[#06392f]" /> Have a Coupon?
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="PROMO CODE"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs uppercase focus:outline-none focus:border-[#06392f]"
              />
              <button
                type="submit"
                className="bg-slate-900 hover:bg-[#06392f] text-white text-xs font-bold px-4 py-2 rounded-xl transition"
              >
                Apply
              </button>
            </div>
            {couponMessage && <p className="text-xs text-emerald-600 font-medium">{couponMessage}</p>}
            {couponError && <p className="text-xs text-red-600 font-medium">{couponError}</p>}
          </form>

          {/* Checkout CTA */}
          <div className="pt-2 space-y-3">
            <button
              type="button"
              onClick={handleProceedCheckout}
              disabled={cartItems.some((item) => {
                const stock = Number(item.product?.quantity);
                return !Number.isFinite(stock) || stock <= 0 || item.quantity > stock;
              })}
              className="w-full bg-[#06392f] hover:bg-[#03241e] text-white font-bold py-3.5 rounded-xl text-center text-sm flex items-center justify-center gap-2 shadow-sm transition cursor-pointer disabled:bg-slate-300 disabled:cursor-not-allowed"
            >
              {!isAuthenticated ? (
                <>
                  <LogIn className="w-4 h-4" /> Sign In to Checkout
                </>
              ) : (
                <>
                  Proceed to Checkout <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <Link
              href="/shop"
              className="w-full text-center text-xs text-slate-500 hover:text-[#06392f] block py-1 transition flex items-center justify-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Continue Shopping
            </Link>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-slate-400 pt-2 border-t border-slate-100">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>Guaranteed secure transactions with encrypted checkout</span>
          </div>
        </div>
      </div>
    </div>
  );
}
