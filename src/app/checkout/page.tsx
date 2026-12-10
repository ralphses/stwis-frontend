'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { isSafePaymentUrl } from '@/lib/security';
import {
  ShieldCheck,
  Truck,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  LogIn,
  Loader2,
  CreditCard,
  Edit2,
  Lock,
  Wallet,
  Building,
  Check,
  MessageCircle,
} from 'lucide-react';

export default function CheckoutPage() {
  const router = useRouter();
  const { user, isAuthenticated, openAuthModal } = useAuth();
  const { cartItems, cartTotal, clearCart } = useCart();

  const [checkoutStep, setCheckoutStep] = useState<'shipping' | 'payment'>('shipping');
  const [paymentMethod, setPaymentMethod] = useState<'opay' | 'on_delivery' | 'whatsapp'>('opay');
  const [paymentGateway, setPaymentGateway] = useState<'opay' | '9psb'>('opay');
  const [deliveryPaymentGateway, setDeliveryPaymentGateway] = useState<'opay' | '9psb' | null>(null);

  const [states, setStates] = useState<string[]>([]);
  const [statesAndLgas, setStatesAndLgas] = useState<Record<string, string[]>>({});
  const [lgas, setLgas] = useState<string[]>([]);

  // Form state
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    state: '',
    lga: '',
    address: '',
    notes: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [redirectingUrl, setRedirectingUrl] = useState<string | null>(null);
  const [orderPlaced, setOrderPlaced] = useState<{ orderNo: string; paymentMethod: string } | null>(null);
  const [whatsappCheckout, setWhatsappCheckout] = useState<{ orderNo: string; url: string } | null>(null);
  const [whatsappEnabled, setWhatsappEnabled] = useState(false);
  const [paymentChannels, setPaymentChannels] = useState({
    opay: true,
    nine_psb: false,
    on_delivery: true,
    whatsapp: false,
  });

  useEffect(() => {
    const fetchStates = async () => {
      try {
        const res = await api.getCheckoutStates();
        if (res.success && res.data) {
          setStates(res.data.states || []);
          setStatesAndLgas(res.data.states_and_lgas || {});
        }
      } catch (err) {
        console.error('Failed to load Nigerian states:', err);
      }
    };
    fetchStates();
    api.getWhatsappConfig().then((res) => {
      if (!res.success || !res.data) return;

      const channels = res.data.channels || {
        opay: true,
        nine_psb: false,
        on_delivery: true,
        whatsapp: Boolean(res.data.enabled),
      };
      setPaymentChannels(channels);
      setWhatsappEnabled(Boolean(channels.whatsapp));

      if (channels.whatsapp) setPaymentMethod('whatsapp');
      else if (channels.opay) setPaymentMethod('opay');
      else if (channels.nine_psb) {
        setPaymentMethod('opay');
        setPaymentGateway('9psb');
      } else if (channels.on_delivery) setPaymentMethod('on_delivery');
    }).catch(() => setWhatsappEnabled(false));
  }, []);

  const handleStateChange = (stateName: string) => {
    setFormData({ ...formData, state: stateName, lga: '' });
    if (statesAndLgas[stateName]) {
      setLgas(statesAndLgas[stateName]);
    } else {
      setLgas([]);
    }
  };

  useEffect(() => {
    if (user) {
      const names = (user.name || '').trim().split(' ');
      setFormData((prev) => ({
        ...prev,
        firstName: prev.firstName || names[0] || '',
        lastName: prev.lastName || names.slice(1).join(' ') || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
        address: prev.address || user.address || '',
      }));
    }
  }, [user]);

  // Step 1: Validate and move to Payment Step
  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) return;

    const stockIssue = cartItems.find((item) => {
      const stock = Number(item.product?.quantity);
      return !Number.isFinite(stock) || stock <= 0 || item.quantity > stock;
    });
    if (stockIssue) {
      const stock = Number(stockIssue.product?.quantity);
      setErrorMessage(!Number.isFinite(stock) || stock <= 0
        ? `${stockIssue.product.title} is out of stock.`
        : `Only ${stock} unit${stock === 1 ? '' : 's'} of ${stockIssue.product.title} are available.`);
      return;
    }

    if (!isAuthenticated) {
      openAuthModal('signin');
      return;
    }

    if (
      !formData.firstName.trim() ||
      !formData.lastName.trim() ||
      !formData.email.trim() ||
      !formData.phone.trim() ||
      !formData.state.trim() ||
      !formData.lga.trim() ||
      !formData.address.trim()
    ) {
      setErrorMessage('Please fill in all required shipping fields.');
      return;
    }

    setErrorMessage('');
    setCheckoutStep('payment');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Step 2: Place order and initiate payment via OPay
  const handleExecutePayment = async () => {
    if (cartItems.length === 0) return;

    const stockIssue = cartItems.find((item) => {
      const stock = Number(item.product?.quantity);
      return !Number.isFinite(stock) || stock <= 0 || item.quantity > stock;
    });
    if (stockIssue) {
      const stock = Number(stockIssue.product?.quantity);
      setErrorMessage(!Number.isFinite(stock) || stock <= 0
        ? `${stockIssue.product.title} is out of stock.`
        : `Only ${stock} unit${stock === 1 ? '' : 's'} of ${stockIssue.product.title} are available.`);
      return;
    }

    if (!isAuthenticated) {
      openAuthModal('signin');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');
    try {
      // Sync items to backend
      for (const item of cartItems) {
        const ref = item.product?.reference || (item.product?.id ? String(item.product.id) : '');
        if (ref) {
          try {
            await api.addToCart(ref, item.quantity);
          } catch (e) {
            console.warn('Sync cart item notice:', e);
          }
        }
      }

      const itemsPayload = cartItems
        .map((item) => {
          const ref = item.product?.reference || (item.product?.id ? String(item.product.id) : '');
          return {
            reference: ref,
            product: ref,
            quantity: item.quantity,
          };
        })
        .filter((i) => Boolean(i.reference));

      const fullName = `${formData.firstName} ${formData.lastName}`.trim();
      const res = await api.placeOrder({
        name: fullName || 'Customer',
        first_name: formData.firstName,
        last_name: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        state: formData.state,
        lga: formData.lga,
        address: formData.address,
        address2: '',
        landmark: formData.address,
        notes: formData.notes,
        additionalInfo: formData.notes || '',
        items: itemsPayload,
        payment_method: paymentMethod === 'whatsapp' ? 'whatsapp' : (paymentMethod === 'opay' ? 'online' : 'on_delivery'),
        payment_gateway: paymentMethod === 'opay' ? paymentGateway : deliveryPaymentGateway,
      });

      if (res.success && res.data) {
        if (paymentMethod === 'whatsapp' && res.data.whatsapp_phone && res.data.whatsapp_order) {
          const order = res.data.whatsapp_order;
          const lines = order.items.map((item) => `- ${item.title} x${item.quantity} — ₦${item.line_amount.toLocaleString('en-NG')}`).join('\n');
          const delivery = order.delivery;
          const message = [
            'Hello STWIS, I would like to confirm my order.',
            '',
            `Order number: ${order.order_no}`,
            `Order reference: ${order.order_reference}`,
            '',
            'Items:',
            lines,
            '',
            `Total: ₦${order.total_price.toLocaleString('en-NG')}`,
            '',
            'Delivery details:',
            `Name: ${order.customer.name}`,
            `Phone: ${order.customer.phone}`,
            `Email: ${order.customer.email}`,
            `Address: ${delivery.address}${delivery.address2 ? `, ${delivery.address2}` : ''}`,
            `Landmark: ${delivery.landmark || 'N/A'}`,
            `LGA/State: ${delivery.lga}, ${delivery.state}`,
            `Notes: ${delivery.notes || 'N/A'}`,
            '',
            'Please confirm payment instructions and order fulfillment.',
          ].join('\n');
          const url = `https://wa.me/${res.data.whatsapp_phone}?text=${encodeURIComponent(message)}`;
          clearCart();
          setWhatsappCheckout({ orderNo: order.order_no, url });
          window.setTimeout(() => window.location.assign(url), 100);
          return;
        }
        if (paymentMethod === 'on_delivery') {
          clearCart();
          setOrderPlaced({ orderNo: res.data.order_no, paymentMethod: 'Pay on delivery' });
          return;
        }

        const payUrl = res.data.payment_url;

        if (payUrl && isSafePaymentUrl(payUrl)) {
          window.location.assign(payUrl);
          return;
        }

        // If payment URL is null, try explicit initiate
        try {
          const initRes = await api.initiatePayment(res.data.order_reference);
          if (initRes.success && isSafePaymentUrl(initRes.data?.payment_url)) {
            window.location.assign(initRes.data.payment_url);
            return;
          }
        } catch (e) {
          console.warn('Fallback initiate notice:', e);
        }

        // Redirect to payment status page for order retry
        router.push(`/checkout/payment-status?reference=${res.data.order_reference}`);
      } else {
            setErrorMessage(res.message || 'Failed to place order. Please check your information.');
      }
    } catch {
      setErrorMessage('A network error occurred while processing checkout.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (orderPlaced) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-6">
        <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-3xl mx-auto flex items-center justify-center shadow-inner">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h1 className="text-3xl font-black text-slate-900">Order placed successfully</h1>
          <p className="text-slate-500 text-sm">Order {orderPlaced.orderNo} is confirmed. Payment will be collected when your order is delivered.</p>
        </div>
        <div className="flex flex-col sm:flex-row justify-center gap-3">
          <Link href="/dashboard?tab=orders" className="bg-[#06392f] text-white font-bold px-6 py-3 rounded-xl text-sm">Track my order</Link>
          <Link href="/shop" className="bg-slate-100 text-slate-700 font-bold px-6 py-3 rounded-xl text-sm">Continue shopping</Link>
        </div>
      </div>
    );
  }

  if (whatsappCheckout) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-6">
        <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-3xl mx-auto flex items-center justify-center shadow-inner">
          <MessageCircle className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h1 className="text-3xl font-black text-slate-900">Opening WhatsApp</h1>
          <p className="text-slate-500 text-sm">Order {whatsappCheckout.orderNo} was created. Review the prepared message and press Send in WhatsApp.</p>
        </div>
        <div className="flex flex-col sm:flex-row justify-center gap-3">
          <a href={whatsappCheckout.url} className="bg-[#25D366] text-white font-bold px-6 py-3 rounded-xl text-sm">Open WhatsApp</a>
          <Link href="/dashboard?tab=orders" className="bg-slate-100 text-slate-700 font-bold px-6 py-3 rounded-xl text-sm">Track my order</Link>
        </div>
      </div>
    );
  }

  // Redirecting Overlay
  if (redirectingUrl) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center space-y-6">
        <div className="w-20 h-20 bg-emerald-50 text-[#06392f] rounded-3xl mx-auto flex items-center justify-center shadow-inner animate-pulse">
          <Loader2 className="w-10 h-10 animate-spin" />
        </div>
        <div className="space-y-2">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Opening secure payment checkout...
          </h2>
          <p className="text-slate-500 text-sm max-w-md mx-auto">
            Your payment provider is opening in a new tab. Keep this tab open to monitor confirmation.
          </p>
        </div>
        <div className="pt-4">
          <a
            href={redirectingUrl}
            className="inline-flex items-center gap-2 bg-[#06392f] hover:bg-[#03231d] text-white font-semibold px-8 py-3.5 rounded-xl text-sm transition shadow-sm"
          >
            <CreditCard className="w-4 h-4" /> Click here if not redirected automatically
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header & Breadcrumb */}
      <div>
        <Link
          href={checkoutStep === 'payment' ? '#' : '/cart'}
          onClick={(e) => {
            if (checkoutStep === 'payment') {
              e.preventDefault();
              setCheckoutStep('shipping');
            }
          }}
          className="text-xs font-semibold text-slate-500 hover:text-[#06392f] inline-flex items-center gap-1 mb-2 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {checkoutStep === 'payment' ? 'Back to Shipping Information' : 'Back to Cart'}
        </Link>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Checkout</h1>
      </div>

      {/* Stepper Progress Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs max-w-2xl mx-auto">
        <div className="grid grid-cols-3 items-center text-center text-xs font-semibold">
          {/* Step 1 */}
          <div
            onClick={() => setCheckoutStep('shipping')}
            className={`flex items-center justify-center gap-2 cursor-pointer transition ${
              checkoutStep === 'shipping'
                ? 'text-[#06392f] font-bold'
                : 'text-emerald-700'
            }`}
          >
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] ${
                checkoutStep === 'shipping'
                  ? 'bg-[#06392f] text-white'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              {checkoutStep === 'payment' ? <Check className="w-3.5 h-3.5" /> : '1'}
            </span>
            <span className="hidden sm:inline">Shipping</span>
          </div>

          {/* Divider */}
          <div className="h-0.5 bg-slate-200 relative mx-2">
            <div
              className={`h-full bg-[#06392f] transition-all duration-300 ${
                checkoutStep === 'payment' ? 'w-full' : 'w-0'
              }`}
            />
          </div>

          {/* Step 2 */}
          <div
            className={`flex items-center justify-center gap-2 transition ${
              checkoutStep === 'payment'
                ? 'text-[#06392f] font-bold'
                : 'text-slate-400'
            }`}
          >
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] ${
                checkoutStep === 'payment'
                  ? 'bg-[#06392f] text-white'
                  : 'bg-slate-100 text-slate-500'
              }`}
            >
              2
            </span>
            <span className="hidden sm:inline">Payment</span>
          </div>
        </div>
      </div>

      {errorMessage && (
        <div className="p-4 bg-red-50 text-red-700 rounded-2xl text-xs flex items-center gap-2 border border-red-200 max-w-4xl mx-auto">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Main Checkout Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* LEFT COLUMN: Shipping Form (Step 1) OR Payment Review (Step 2) */}
        <div className="lg:col-span-8 space-y-6">
          {/* ================= STEP 1: SHIPPING DETAILS ================= */}
          {checkoutStep === 'shipping' && (
            <div className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 pb-3 border-b border-slate-100">
                <Truck className="w-4 h-4 text-[#06392f]" /> Shipping & Delivery Information
              </h3>

              {!isAuthenticated && (
                <div className="p-4 bg-emerald-50/80 border border-emerald-200/80 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-emerald-950">
                  <div className="flex items-center gap-2.5">
                    <LogIn className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>
                      <strong>Account required for checkout:</strong> Please sign in or register to finalize your order.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openAuthModal('signin')}
                    className="bg-[#06392f] hover:bg-[#03241e] text-white text-xs font-semibold px-4 py-2 rounded-xl transition shadow-xs shrink-0 cursor-pointer text-center"
                  >
                    Sign In / Sign Up
                  </button>
                </div>
              )}

              <form onSubmit={handleProceedToPayment} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1.5">First Name *</label>
                    <input
                      type="text"
                      required
                      value={formData.firstName}
                      onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                      placeholder="e.g. Chukwudi"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#06392f]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1.5">Last Name *</label>
                    <input
                      type="text"
                      required
                      value={formData.lastName}
                      onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                      placeholder="e.g. Adeleke"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#06392f]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1.5">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="chukwudi@example.com"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#06392f]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1.5">Phone Number *</label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="08012345678"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#06392f]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1.5">State *</label>
                    <select
                      required
                      value={formData.state}
                      onChange={(e) => handleStateChange(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#06392f]"
                    >
                      <option value="">Select State</option>
                      {states.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1.5">L.G.A. *</label>
                    <select
                      required
                      disabled={!formData.state || lgas.length === 0}
                      value={formData.lga}
                      onChange={(e) => setFormData({ ...formData, lga: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#06392f] disabled:bg-slate-100 disabled:text-slate-400"
                    >
                      <option value="">Select LGA</option>
                      {lgas.map((l) => (
                        <option key={l} value={l}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1.5">Street Address *</label>
                  <input
                    type="text"
                    required
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="e.g. 15 Admiralty Way, Lekki Phase 1"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#06392f]"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1.5">Delivery Notes / Landmark (Optional)</label>
                  <textarea
                    rows={2}
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Near Zenith Bank, leave with front desk..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#06392f]"
                  />
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    className="w-full bg-[#06392f] hover:bg-[#03241e] text-white font-bold py-3.5 px-6 rounded-2xl text-xs sm:text-sm transition shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {!isAuthenticated ? (
                      <>
                        <LogIn className="w-4 h-4" /> Sign In to Continue to Payment
                      </>
                    ) : (
                      <>
                        Continue to Payment <CreditCard className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ================= STEP 2: PAYMENT PAGE ================= */}
          {checkoutStep === 'payment' && (
            <div className="space-y-6">
              {/* Shipping Address Review Box */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Truck className="w-4 h-4 text-[#06392f]" /> Delivery Address
                  </h3>
                  <button
                    type="button"
                    onClick={() => setCheckoutStep('shipping')}
                    className="text-xs font-semibold text-[#06392f] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" /> Edit
                  </button>
                </div>

                <div className="text-xs text-slate-600 space-y-1">
                  <p className="font-bold text-slate-900 text-sm">
                    {formData.firstName} {formData.lastName}
                  </p>
                  <p>{formData.address}</p>
                  <p>
                    {formData.lga}, {formData.state} State
                  </p>
                  <p className="text-slate-500 pt-1">
                    Phone: <span className="font-semibold text-slate-700">{formData.phone}</span> | Email:{' '}
                    <span className="font-semibold text-slate-700">{formData.email}</span>
                  </p>
                  {formData.notes && (
                    <p className="text-slate-500 italic pt-1">Notes: {formData.notes}</p>
                  )}
                </div>
              </div>

              {/* Payment Methods Card */}
              <div className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-[#06392f]" /> Select Payment Method
                  </h3>
                  <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                    <Lock className="w-3 h-3" /> 256-bit SSL Secure
                  </span>
                </div>

                {/* OPay Payment Option */}
                {paymentChannels.opay && <div
                  onClick={() => { setPaymentMethod('opay'); setPaymentGateway('opay'); }}
                  className={`p-5 rounded-2xl border-2 transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    paymentMethod === 'opay' && paymentGateway === 'opay'
                      ? 'border-[#06392f] bg-emerald-50/30 ring-2 ring-[#06392f]/10'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-start sm:items-center gap-3.5">
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 sm:mt-0 ${
                        paymentMethod === 'opay' && paymentGateway === 'opay'
                          ? 'border-[#06392f] bg-[#06392f]'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {paymentMethod === 'opay' && paymentGateway === 'opay' && <div className="w-2 h-2 rounded-full bg-white" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-3">
                        <img src="/opay-logo.jpg" alt="OPay" className="h-9 w-9 rounded-lg object-contain" />
                        <span className="font-bold text-slate-900 text-sm">
                          OPay Secure Checkout
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        Pay securely through OPay with debit or credit cards, direct bank transfer, USSD, or your OPay Wallet. You’ll be redirected to OPay’s hosted checkout to complete payment.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 sm:self-center pl-8 sm:pl-0">
                    <span className="px-2 py-1 bg-slate-100 rounded text-[10px] font-mono font-bold text-slate-600">
                      Card
                    </span>
                    <span className="px-2 py-1 bg-slate-100 rounded text-[10px] font-mono font-bold text-slate-600">
                      Transfer
                    </span>
                    <span className="px-2 py-1 bg-slate-100 rounded text-[10px] font-mono font-bold text-slate-600">
                      OPay App
                    </span>
                  </div>
                </div>}

                {/* WhatsApp Checkout Option */}
                {paymentChannels.whatsapp && <div
                  onClick={() => whatsappEnabled && setPaymentMethod('whatsapp')}
                  className={`p-5 rounded-2xl border-2 transition-all flex items-start gap-3.5 ${paymentMethod === 'whatsapp'
                    ? 'border-[#25D366] bg-emerald-50/30 ring-2 ring-[#25D366]/10 cursor-pointer'
                    : 'border-slate-200 hover:border-slate-300 bg-white cursor-pointer'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${paymentMethod === 'whatsapp' ? 'border-[#25D366] bg-[#25D366]' : 'border-slate-300 bg-white'}`}>
                    {paymentMethod === 'whatsapp' && <div className="w-2 h-2 rounded-full bg-white" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <MessageCircle className="w-5 h-5 text-[#25D366]" />
                      <span className="font-bold text-slate-900 text-sm">Checkout via WhatsApp</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">Your order will be created and opened in WhatsApp for confirmation. You can edit the message before sending.</p>
                  </div>
                </div>}

                {paymentChannels.nine_psb && <div
                  onClick={() => { setPaymentMethod('opay'); setPaymentGateway('9psb'); }}
                  className={`p-5 rounded-2xl border-2 transition-all cursor-pointer flex items-center gap-3.5 ${
                    paymentMethod === 'opay' && paymentGateway === '9psb'
                      ? 'border-[#06392f] bg-emerald-50/30 ring-2 ring-[#06392f]/10'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${paymentMethod === 'opay' && paymentGateway === '9psb' ? 'border-[#06392f] bg-[#06392f]' : 'border-slate-300 bg-white'}`}>
                    {paymentMethod === 'opay' && paymentGateway === '9psb' && <div className="w-2 h-2 rounded-full bg-white" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-3">
                      <img src="/9psb-logo.png" alt="9PSB Payment Service Bank" className="h-10 w-auto max-w-[150px] object-contain" />
                      <span className="font-bold text-slate-900 text-sm">Secure Checkout</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">Pay securely through 9PSB using its supported digital payment channels. You’ll be redirected to 9PSB’s secure checkout to complete payment.</p>
                  </div>
                </div>}

                {/* Pay on Delivery Option */}
                {paymentChannels.on_delivery && <div
                  onClick={() => setPaymentMethod('on_delivery')}
                  className={`p-5 rounded-2xl border-2 transition-all cursor-pointer flex items-start gap-3.5 ${
                    paymentMethod === 'on_delivery'
                      ? 'border-[#06392f] bg-emerald-50/30 ring-2 ring-[#06392f]/10'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${paymentMethod === 'on_delivery' ? 'border-[#06392f] bg-[#06392f]' : 'border-slate-300 bg-white'}`}>
                    {paymentMethod === 'on_delivery' && <div className="w-2 h-2 rounded-full bg-white" />}
                  </div>
                  <div>
                    <span className="font-bold text-slate-900 text-sm">Pay on delivery</span>
                    <p className="text-xs text-slate-500 mt-1">Pay the delivery person by cash, transfer, or POS when your order arrives.</p>
                    {paymentMethod === 'on_delivery' && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        {(['cash', 'opay', '9psb'] as const).map((channel) => (
                          <button key={channel} type="button" onClick={() => setDeliveryPaymentGateway(channel === 'cash' ? null : channel)} className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${((channel === 'cash' && !deliveryPaymentGateway) || deliveryPaymentGateway === channel) ? 'bg-[#06392f] text-white border-[#06392f]' : 'bg-white text-slate-600 border-slate-200'}`}>
                            {channel === 'cash' ? 'Cash' : channel.toUpperCase()}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>}

                {!paymentChannels.opay && !paymentChannels.nine_psb && !paymentChannels.on_delivery && !paymentChannels.whatsapp && (
                  <div className="p-5 rounded-2xl border border-amber-200 bg-amber-50 text-sm text-amber-800">
                    No payment channel is currently available. Please contact support.
                  </div>
                )}

                {/* Buyer Protection Guarantee */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-3 text-xs text-slate-600">
                  <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                  <div>
                    <span className="font-bold text-slate-900">Escrow Buyer Protection:</span> Your payment is safely held until your products are delivered and verified.
                  </div>
                </div>

                {/* Payment CTA */}
                <div className="pt-2 flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={() => setCheckoutStep('shipping')}
                    className="w-full sm:w-1/3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-3.5 px-6 rounded-2xl text-xs transition cursor-pointer"
                  >
                    Back to Shipping
                  </button>

                  <button
                    type="button"
                    onClick={handleExecutePayment}
                    disabled={isSubmitting}
                    className="w-full sm:w-2/3 bg-[#06392f] hover:bg-[#03241e] text-white font-bold py-3.5 px-6 rounded-2xl text-xs sm:text-sm transition shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" /> Processing Payment...
                      </>
                    ) : paymentMethod === 'whatsapp' ? (
                      <> <MessageCircle className="w-4 h-4" /> Continue in WhatsApp </>
                    ) : paymentMethod === 'on_delivery' ? (
                      <> <Truck className="w-4 h-4" /> Place order — pay on delivery </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4" /> Pay ₦{cartTotal.toLocaleString('en-NG')} with {paymentGateway.toUpperCase()}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Order Review & Breakdown */}
        <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-6 h-fit">
          <h3 className="text-base font-bold text-slate-900 pb-3 border-b border-slate-100">
            Order Review ({cartItems.length} items)
          </h3>

          <div className="space-y-3 divide-y divide-slate-100 max-h-72 overflow-y-auto pr-1">
            {cartItems.map((item) => (
              <div key={item.product.reference} className="pt-3 flex items-center gap-3 text-xs">
                <div className="w-12 h-12 rounded-xl bg-slate-50 overflow-hidden shrink-0 border border-slate-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.product.main_image_url || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=100&q=80'}
                    alt={item.product.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-slate-800 truncate">{item.product.title}</h4>
                  <span className="text-slate-400">Qty: {item.quantity}</span>
                </div>
                <span className="font-bold text-slate-900">
                  ₦{item.subtotal.toLocaleString('en-NG')}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-2 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal:</span>
              <span className="font-bold text-slate-900">₦{cartTotal.toLocaleString('en-NG')}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Shipping Fee:</span>
              <span className="text-emerald-600 font-semibold">Free Delivery</span>
            </div>
            <div className="flex justify-between text-sm font-black text-slate-900 pt-2 border-t border-slate-100">
              <span>Total to Pay:</span>
              <span className="text-[#06392f]">₦{cartTotal.toLocaleString('en-NG')}</span>
            </div>
          </div>

          <div className="p-3 bg-[#06392f]/10 text-[#06392f] rounded-xl text-xs flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0 text-[#06392f]" />
            <span>Escrow protection on all purchases. Pay safely with confidence.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
