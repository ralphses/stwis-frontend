'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { normalizeRole } from '@/lib/auth';
import {
  Building2,
  User,
  Mail,
  Phone,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  Boxes,
  HelpCircle,
  ChevronRight,
  Store,
  DollarSign,
  Clock,
} from 'lucide-react';

const CATEGORY_OPTIONS = [
  'Smartphones & Tablets',
  'Laptops & Computers',
  'Audio & Accessories',
  'Wearables & Smartwatches',
  'Gaming & Consoles',
  'Replacement Parts',
];

const FAQS = [
  {
    q: 'How does the partner approval process work?',
    a: 'After you submit your application, our Super Admin team reviews your business information and contact details. Once approved, your Partner account is activated and you will receive access to the Partner Portal.',
  },
  {
    q: 'What can I do once approved as a partner?',
    a: 'You can immediately log in to your dedicated Partner Portal at /partner/dashboard, upload devices for sale with pricing and photos, manage inventory levels, and track product performance.',
  },
  {
    q: 'Are there any setup or listing fees?',
    a: 'No upfront listing fees are required. You can apply for partnership and begin onboarding your inventory without initial setup costs.',
  },
  {
    q: 'What quality standards are expected?',
    a: 'We require accurate descriptions of device condition (New, Refurbished, or Fair) and authentic hardware to maintain high customer satisfaction.',
  },
];

export default function BecomeAPartnerPage() {
  const { user, isAuthenticated, isLoading: authLoading, openAuthModal } = useAuth();
  const [formData, setFormData] = useState({
    business_name: '',
    contact_name: '',
    email: '',
    phone: '',
    business_address: '',
    description: '',
  });

  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [reference, setReference] = useState('');
  const [error, setError] = useState<string | null>(null);

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (
      !formData.business_name ||
      !formData.contact_name ||
      !formData.email ||
      !formData.phone ||
      !formData.business_address
    ) {
      setError('Please fill in all required fields marked with *');
      return;
    }

    if (selectedCategories.length === 0) {
      setError('Please select at least one product category.');
      return;
    }

    try {
      setLoading(true);
      const res = await api.submitPartnerRequest({
        business_name: formData.business_name,
        contact_name: formData.contact_name,
        email: formData.email,
        phone: formData.phone,
        business_address: formData.business_address,
        product_categories: selectedCategories,
        description: formData.description,
      });

      if (!res.success) {
        throw new Error(res.message || 'Failed to submit application.');
      }

      setReference(res.data?.request?.reference || `PRT-${crypto.randomUUID().slice(0, 8).toUpperCase()}`);
      setSubmitted(true);
      window.scrollTo({ top: 300, behavior: 'smooth' });
    } catch (err: any) {
      setError(err?.message || 'Failed to submit application. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return <div className="min-h-screen bg-slate-50 flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-[#06392f]" /></div>;
  }

  const isCustomer = isAuthenticated && normalizeRole(user?.role) === 'customer';
  if (!isCustomer) {
    const isUnauthenticated = !isAuthenticated;
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 shadow-sm p-8 text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-100 text-[#06392f] flex items-center justify-center"><Store className="w-7 h-7" /></div>
          <h1 className="mt-5 text-2xl font-black text-slate-900">Customer account required</h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-500">
            {isUnauthenticated
              ? 'Only signed-in Customer accounts can apply to become a Stwis partner.'
              : 'Only Customer accounts can apply to become a Stwis partner. Your current role cannot submit an application.'}
          </p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            {isUnauthenticated ? (
              <>
                <button type="button" onClick={() => openAuthModal('signin')} className="px-5 py-2.5 rounded-xl bg-[#06392f] text-white text-sm font-semibold">Sign in</button>
                <button type="button" onClick={() => openAuthModal('signup')} className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold">Create Customer Account</button>
              </>
            ) : (
              <Link href="/" className="px-5 py-2.5 rounded-xl bg-[#06392f] text-white text-sm font-semibold">Return to Store</Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Top Breadcrumb & Hero */}
      <section className="bg-gradient-to-b from-[#042820] via-[#06392f] to-[#08473a] text-white pt-10 pb-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-emerald-400/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 left-10 w-80 h-80 bg-teal-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="max-w-6xl mx-auto relative z-10">
          <nav className="flex items-center gap-2 text-xs text-emerald-200/80 mb-6">
            <Link href="/" className="hover:text-white transition">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-white font-medium">Become a Partner</span>
          </nav>

          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-xs font-semibold uppercase tracking-wider mb-4">
              <Store className="w-3.5 h-3.5" /> Merchant & Vendor Onboarding
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Sell Your Gadgets & Devices on{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 to-teal-200">
                STWIS Marketplace
              </span>
            </h1>
            <p className="mt-4 text-base sm:text-lg text-emerald-100/90 leading-relaxed max-w-2xl">
              Connect directly with high-intent tech buyers. Submit your merchant application below to get reviewed and approved by our Super Admin team.
            </p>
          </div>
        </div>
      </section>

      {/* Process Steps */}
      <section className="-mt-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl p-6 shadow-md border border-slate-100 flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center shrink-0">
              1
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Apply in 2 Minutes</h3>
              <p className="text-slate-500 text-xs mt-1">
                Provide your business info, contact details, and product lines.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-md border border-slate-100 flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-primary-100 text-primary-800 font-bold flex items-center justify-center shrink-0">
              2
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Super Admin Review</h3>
              <p className="text-slate-500 text-xs mt-1">
                Our administration verifies your application and activates your Partner status.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-md border border-slate-100 flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-800 font-bold flex items-center justify-center shrink-0">
              3
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Upload & Sell</h3>
              <p className="text-slate-500 text-xs mt-1">
                Access your Partner Portal to list inventory and start fulfilling orders.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Form & Benefits Grid */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Form Card */}
          <div className="lg:col-span-7 bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200">
            {submitted ? (
              <div className="text-center py-12 space-y-4">
                <div className="w-16 h-16 bg-emerald-100 border border-emerald-200 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-sm">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900">Application Submitted!</h2>
                <p className="text-slate-600 max-w-md mx-auto text-sm leading-relaxed">
                  Thank you for applying to become a partner. Our Super Admin team has received your request and will review it promptly.
                </p>
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl inline-block text-left text-sm space-y-1 my-2">
                  <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Your Application Reference</p>
                  <p className="font-mono text-[#06392f] font-bold text-lg">{reference}</p>
                  <p className="text-xs text-slate-500">Contact Email: <span className="text-slate-800 font-medium">{formData.email}</span></p>
                </div>
                <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <Link
                    href="/"
                    className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#06392f] hover:bg-[#042820] text-white text-sm font-semibold transition"
                  >
                    Return to Store
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setFormData({
                        business_name: '',
                        contact_name: '',
                        email: '',
                        phone: '',
                        business_address: '',
                        description: '',
                      });
                      setSelectedCategories([]);
                    }}
                    className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium transition"
                  >
                    Submit Another Application
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Partner Application Form</h2>
                  <p className="text-slate-500 text-xs mt-1">
                    Complete the details below. All verified merchants receive access to the Partner Portal.
                  </p>
                </div>

                {error && (
                  <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Business / Store Name *
                    </label>
                    <div className="relative">
                      <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                      <input
                        type="text"
                        required
                        value={formData.business_name}
                        onChange={(e) => setFormData({ ...formData, business_name: e.target.value })}
                        placeholder="e.g. Prime Tech Gadgets Ltd"
                        className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50/70 border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Contact Person Full Name *
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                      <input
                        type="text"
                        required
                        value={formData.contact_name}
                        onChange={(e) => setFormData({ ...formData, contact_name: e.target.value })}
                        placeholder="e.g. Alex Johnson"
                        className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50/70 border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Business Email Address *
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="e.g. partner@primetech.com"
                        className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50/70 border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Phone / WhatsApp Number *
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="e.g. +234 800 123 4567"
                        className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50/70 border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Physical Store or Business Address *
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                    <input
                      type="text"
                      required
                      value={formData.business_address}
                      onChange={(e) => setFormData({ ...formData, business_address: e.target.value })}
                      placeholder="e.g. Suite 4, Computer Village Plaza, Ikeja, Lagos"
                      className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50/70 border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Device Categories You Offer *
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {CATEGORY_OPTIONS.map((cat) => {
                      const isChecked = selectedCategories.includes(cat);
                      return (
                        <button
                          type="button"
                          key={cat}
                          onClick={() => toggleCategory(cat)}
                          className={`px-3 py-2 rounded-xl text-xs font-medium text-left transition border ${
                            isChecked
                              ? 'bg-[#06392f] border-[#06392f] text-white'
                              : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          <span className="mr-1.5">{isChecked ? '✓' : '+'}</span>
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Additional Information / Inventory Overview (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Tell us about the brands, warranty coverage, or volume of devices you can supply..."
                    className="w-full p-3 text-xs sm:text-sm bg-slate-50/70 border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#06392f] focus:bg-white transition resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 px-4 rounded-xl bg-[#06392f] hover:bg-[#042820] text-white font-semibold text-sm shadow-md transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Submitting Application...
                    </>
                  ) : (
                    <>
                      Submit Application
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          {/* Right Column: Why Partner & FAQs */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-4">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#06392f]" /> Why Partner with STWIS?
              </h3>
              <div className="space-y-4 pt-1">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700 shrink-0">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-slate-900">Direct Customer Footfall</h4>
                    <p className="text-slate-500 text-xs mt-0.5">
                      Your products are showcased directly on the homepage and catalog visited by active gadget buyers.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700 shrink-0">
                    <Boxes className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-slate-900">Full Merchant Control</h4>
                    <p className="text-slate-500 text-xs mt-0.5">
                      Set your own prices, adjust stock quantities anytime, and monitor listing performance.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700 shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-slate-900">Rapid Admin Approval</h4>
                    <p className="text-slate-500 text-xs mt-0.5">
                      Our Super Admin reviews applications quickly to get verified merchants onboarded with zero friction.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* FAQs */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
              <h3 className="font-bold text-slate-900 text-base mb-4 flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-[#06392f]" /> Frequently Asked Questions
              </h3>
              <div className="space-y-3">
                {FAQS.map((faq, idx) => (
                  <div key={idx} className="border-b border-slate-100 pb-3 last:border-none last:pb-0">
                    <h4 className="text-xs font-semibold text-slate-900">{faq.q}</h4>
                    <p className="text-slate-500 text-xs mt-1 leading-relaxed">{faq.a}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
