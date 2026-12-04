'use client';

import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { Product, User } from '@/types';
import { formatNaira } from '@/lib/currency';
import {
  X,
  Plus,
  Trash2,
  Search,
  ShoppingCart,
  User as UserIcon,
  MapPin,
  CreditCard,
  Truck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Package,
} from 'lucide-react';

interface CreateOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOrderCreated: () => void;
}

interface OrderItemEntry {
  product: Product;
  quantity: number;
  price: number;
}

const NIGERIAN_STATES = [
  'Lagos', 'Abuja (FCT)', 'Rivers', 'Oyo', 'Kano', 'Anambra', 
  'Enugu', 'Delta', 'Ogun', 'Edo', 'Kaduna', 'Ondo', 'Others'
];

export const CreateOrderModal: React.FC<CreateOrderModalProps> = ({
  isOpen,
  onClose,
  onOrderCreated,
}) => {
  // Available data from system
  const [catalogProducts, setCatalogProducts] = useState<Product[]>([]);
  const [existingCustomers, setExistingCustomers] = useState<User[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // Customer form state
  const [customerMode, setCustomerMode] = useState<'existing' | 'new'>('new');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [state, setState] = useState('Lagos');
  const [lga, setLga] = useState('Ikeja');
  const [address, setAddress] = useState('');

  // Items in the order
  const [items, setItems] = useState<OrderItemEntry[]>([]);
  const [productSearch, setProductSearch] = useState('');
  const [selectedProductRef, setSelectedProductRef] = useState('');
  const [itemQty, setItemQty] = useState(1);

  // Order settings
  const [deliveryMethod, setDeliveryMethod] = useState('Nationwide Delivery');
  const [orderStatus, setOrderStatus] = useState<'PENDING' | 'PROCESSING' | 'DELIVERED'>('PROCESSING');
  const [paymentStatus, setPaymentStatus] = useState<'paid' | 'unpaid'>('paid');
  const [notes, setNotes] = useState('');

  // Submission state
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Load catalog products and existing customers on open
  useEffect(() => {
    if (isOpen) {
      const loadInitial = async () => {
        setLoadingData(true);
        try {
          const [prodRes, userRes] = await Promise.all([
            api.getAdminProducts(),
            api.getAdminUsers({ role: 'Customer' }),
          ]);
          if (prodRes.success && prodRes.data?.products) {
            setCatalogProducts(prodRes.data.products);
          }
          if (userRes.success && userRes.data?.users) {
            setExistingCustomers(userRes.data.users);
          }
        } catch (err) {
          console.warn('Failed to load products/users for create order modal:', err);
        } finally {
          setLoadingData(false);
        }
      };
      loadInitial();
    }
  }, [isOpen]);

  // Handle selecting an existing customer
  const handleSelectCustomer = (userIdStr: string) => {
    setSelectedCustomerId(userIdStr);
    if (!userIdStr) return;
    const found = existingCustomers.find((c) => String(c.id) === userIdStr);
    if (found) {
      const parts = found.name ? found.name.split(' ') : ['Customer', ''];
      setFirstName(parts[0] || 'Customer');
      setLastName(parts.slice(1).join(' ') || 'User');
      setEmail(found.email || '');
      setPhone(found.phone || '');
      if (found.address) {
        setAddress(found.address);
      }
    }
  };

  // Add product to items
  const handleAddItem = () => {
    if (!selectedProductRef) return;
    const prod = catalogProducts.find((p) => p.reference === selectedProductRef);
    if (!prod) return;

    setItems((prev) => {
      const existsIndex = prev.findIndex((i) => i.product.reference === prod.reference);
      if (existsIndex >= 0) {
        const copy = [...prev];
        copy[existsIndex].quantity += itemQty;
        return copy;
      }
      return [...prev, { product: prod, quantity: itemQty, price: Number(prod.price) || 0 }];
    });

    setSelectedProductRef('');
    setItemQty(1);
  };

  const handleRemoveItem = (index: number) => {
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleUpdateItemQty = (index: number, newQty: number) => {
    if (newQty <= 0) return;
    setItems((prev) => {
      const copy = [...prev];
      copy[index].quantity = newQty;
      return copy;
    });
  };

  const calculateSubtotal = () => {
    return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (items.length === 0) {
      setErrorMessage('Please add at least one product to the order.');
      return;
    }

    if (!firstName || !lastName || !email || !phone || !address) {
      setErrorMessage('Please fill in all required customer details.');
      return;
    }

    try {
      setSubmitting(true);
      // Place order via API
      const res = await api.placeOrder({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        name: `${firstName.trim()} ${lastName.trim()}`,
        email: email.trim(),
        phone: phone.trim(),
        state,
        lga: lga || 'Central',
        address: address.trim(),
        delivery_method: deliveryMethod,
        payment_method: paymentStatus === 'unpaid' ? 'on_delivery' : 'online',
        notes: notes ? `[Admin Created Order] ${notes}` : '[Admin Created Order for Customer]',
        items: items.map((i) => ({
          reference: i.product.reference,
          product: i.product.reference,
          quantity: i.quantity,
        })),
      });

      if (!res.success || !res.data) {
        setErrorMessage(res.message || 'Failed to place order.');
        setSubmitting(false);
        return;
      }

      const orderRef = res.data.order_reference;

      // Update status and payment status if non-default
      try {
        await api.updateAdminOrderStatus(orderRef, orderStatus, paymentStatus);
      } catch (err) {
        console.warn('Could not update status of placed order:', err);
      }

      onOrderCreated();
      onClose();
    } catch (err: any) {
      setErrorMessage(err?.message || 'Error occurred while creating order.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const filteredProducts = catalogProducts.filter((p) =>
    p.title?.toLowerCase().includes(productSearch.toLowerCase())
  );

  const subtotal = calculateSubtotal();

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div 
        className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-100 w-full max-w-3xl overflow-hidden my-6 flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-[#06392f] flex items-center justify-center font-bold">
              <ShoppingCart className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-slate-800 text-base">Order for Customer</h2>
              <p className="text-slate-500 text-xs">Create and record an order on behalf of a buyer</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Section 1: Customer Details */}
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <UserIcon className="w-3.5 h-3.5 text-[#06392f]" /> 1. Customer Information
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCustomerMode('new')}
                  className={`text-xs px-2.5 py-1 rounded-lg font-medium transition cursor-pointer ${
                    customerMode === 'new' ? 'bg-[#06392f] text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  New Customer
                </button>
                <button
                  type="button"
                  onClick={() => setCustomerMode('existing')}
                  className={`text-xs px-2.5 py-1 rounded-lg font-medium transition cursor-pointer ${
                    customerMode === 'existing' ? 'bg-[#06392f] text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  Existing Customer
                </button>
              </div>
            </div>

            {customerMode === 'existing' && (
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Select Registered Customer</label>
                <select
                  value={selectedCustomerId}
                  onChange={(e) => handleSelectCustomer(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-[#06392f]"
                >
                  <option value="">-- Choose a customer --</option>
                  {existingCustomers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.email}) {c.phone ? `- ${c.phone}` : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">First Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Chukwudi"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-[#06392f]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Last Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Adeleke"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-[#06392f]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. customer@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-[#06392f]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Phone Number *</label>
                <input
                  type="tel"
                  required
                  placeholder="e.g. +234 800 000 0000"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-[#06392f]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Delivery State *</label>
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-[#06392f]"
                >
                  {NIGERIAN_STATES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">LGA / City *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ikeja, Lekki, Victoria Island"
                  value={lga}
                  onChange={(e) => setLga(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-[#06392f]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Delivery Address *</label>
              <textarea
                rows={2}
                required
                placeholder="Street address, building number, landmark..."
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-[#06392f] resize-none"
              />
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Section 2: Product Items */}
          <div className="space-y-3.5">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Package className="w-3.5 h-3.5 text-[#06392f]" /> 2. Ordered Devices & Items
            </h3>

            {/* Add product bar */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="flex-1">
                <select
                  value={selectedProductRef}
                  onChange={(e) => setSelectedProductRef(e.target.value)}
                  className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#06392f]"
                >
                  <option value="">-- Select a product from catalog --</option>
                  {catalogProducts.map((p) => (
                    <option key={p.reference} value={p.reference}>
                      {p.title} ({formatNaira(p.price)}) - Stock: {p.quantity ?? 10}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <span className="text-xs text-slate-500">Qty:</span>
                  <input
                    type="number"
                    min="1"
                    value={itemQty}
                    onChange={(e) => setItemQty(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    className="w-14 text-xs p-1.5 bg-white border border-slate-200 rounded-lg text-center"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleAddItem}
                  disabled={!selectedProductRef}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#06392f] hover:bg-[#042820] text-white text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
            </div>

            {/* Items Table / List */}
            {items.length === 0 ? (
              <div className="p-6 border border-dashed border-slate-200 rounded-xl text-center text-xs text-slate-400">
                No items added yet. Select a product above and click &quot;Add&quot;.
              </div>
            ) : (
              <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
                {items.map((item, idx) => (
                  <div key={idx} className="p-3 flex items-center justify-between gap-3 bg-white hover:bg-slate-50/50">
                    <div className="flex items-center gap-2.5 flex-1 min-w-0">
                      <img
                        src={item.product.main_image_url || 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=100'}
                        alt={item.product.title}
                        className="w-9 h-9 rounded-lg object-cover bg-slate-100 shrink-0"
                      />
                      <div className="truncate">
                        <p className="font-semibold text-slate-800 text-xs truncate">{item.product.title}</p>
                        <p className="text-[11px] text-slate-500">{formatNaira(item.price)} each</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleUpdateItemQty(idx, item.quantity - 1)}
                          className="w-6 h-6 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                        >
                          -
                        </button>
                        <span className="w-8 text-center text-xs font-bold text-slate-800">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => handleUpdateItemQty(idx, item.quantity + 1)}
                          className="w-6 h-6 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                        >
                          +
                        </button>
                      </div>

                      <span className="font-bold text-slate-900 text-xs w-20 text-right">
                        {formatNaira(item.price * item.quantity)}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleRemoveItem(idx)}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}

                <div className="p-3.5 bg-slate-50 flex items-center justify-between font-bold text-sm text-slate-800">
                  <span>Order Total:</span>
                  <span className="text-[#06392f] text-base">{formatNaira(subtotal)}</span>
                </div>
              </div>
            )}
          </div>

          <hr className="border-slate-100" />

          {/* Section 3: Order Settings & Payment */}
          <div className="space-y-3.5">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-[#06392f]" /> 3. Status & Delivery Setup
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Order Status</label>
                <select
                  value={orderStatus}
                  onChange={(e) => setOrderStatus(e.target.value as any)}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-[#06392f]"
                >
                  <option value="PROCESSING">Processing</option>
                  <option value="PENDING">Pending</option>
                  <option value="DELIVERED">Delivered</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Payment Status</label>
                <select
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value as any)}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-[#06392f]"
                >
                  <option value="paid">Paid (Confirmed)</option>
                  <option value="unpaid">Unpaid / Cash on Delivery</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Delivery Method</label>
                <select
                  value={deliveryMethod}
                  onChange={(e) => setDeliveryMethod(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-[#06392f]"
                >
                  <option value="Nationwide Delivery">Nationwide Delivery</option>
                  <option value="Store Pickup">Store Pickup</option>
                  <option value="Express Courier">Express Courier</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Order Notes (Optional)</label>
              <input
                type="text"
                placeholder="e.g. Paid via bank transfer; customer will pick up Friday"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-[#06392f]"
              />
            </div>
          </div>

          {/* Modal Footer / Buttons */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting || items.length === 0}
              className="px-6 py-2.5 rounded-xl bg-[#06392f] hover:bg-[#042820] text-white text-xs font-bold shadow-md transition flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Creating Order...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Create Order for Customer
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
