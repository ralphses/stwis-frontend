'use client';

import React, { useState, useEffect } from 'react';
import { Store, MessageSquare, Truck, DollarSign, MapPin, Save, CheckCircle2 } from 'lucide-react';

interface StorefrontSettingsTabProps {
  showToast: (msg: string) => void;
}

const STORAGE_KEY = 'stwis_storefront_settings';

export const StorefrontSettingsTab: React.FC<StorefrontSettingsTabProps> = ({ showToast }) => {
  const [storeName, setStoreName] = useState('STWIS Enterprise');
  const [heroTagline, setHeroTagline] = useState('Certified UK Used Phones & Laptops with 90-Day Warranty');
  const [whatsappNumber, setWhatsappNumber] = useState('+234 803 771 9922');
  const [supportEmail, setSupportEmail] = useState('sales@stwis.com');
  const [deliveryFee, setDeliveryFee] = useState<number>(5000);
  const [freeShippingThreshold, setFreeShippingThreshold] = useState<number>(1000000);
  const [pickupAddress, setPickupAddress] = useState('14 Admiralty Way, Lekki Phase 1, Lagos, Nigeria');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem(STORAGE_KEY);
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          if (parsed.storeName) setStoreName(parsed.storeName);
          if (parsed.heroTagline) setHeroTagline(parsed.heroTagline);
          if (parsed.whatsappNumber) setWhatsappNumber(parsed.whatsappNumber);
          if (parsed.supportEmail) setSupportEmail(parsed.supportEmail);
          if (parsed.deliveryFee !== undefined) setDeliveryFee(parsed.deliveryFee);
          if (parsed.freeShippingThreshold !== undefined) setFreeShippingThreshold(parsed.freeShippingThreshold);
          if (parsed.pickupAddress) setPickupAddress(parsed.pickupAddress);
        } catch {
          // Ignore
        }
      }
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const payload = {
      storeName,
      heroTagline,
      whatsappNumber,
      supportEmail,
      deliveryFee,
      freeShippingThreshold,
      pickupAddress,
    };

    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    }

    setTimeout(() => {
      setSaving(false);
      showToast('Storefront configuration saved successfully');
    }, 400);
  };

  return (
    <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-2xs p-4 sm:p-7 space-y-6">
      {/* Tab Header Banner */}
      <div className="flex items-center gap-3.5 pb-6 border-b border-slate-100">
        <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center justify-center font-black text-xl shadow-2xs shrink-0">
          <Store className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900">Storefront & Delivery Defaults</h3>
          <p className="text-xs text-slate-500">Configure customer support channels, WhatsApp hotlines, and delivery pricing</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Business Trading Name */}
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
              Business Trading Name
            </label>
            <input
              type="text"
              required
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
            />
          </div>

          {/* Official WhatsApp Hotline */}
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
              WhatsApp Support Hotline
            </label>
            <div className="relative">
              <input
                type="text"
                required
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                placeholder="+234 803 771 9922"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
              />
              <MessageSquare className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>
        </div>

        {/* Hero Tagline */}
        <div>
          <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
            Storefront Banner Tagline / Headline
          </label>
          <input
            type="text"
            required
            value={heroTagline}
            onChange={(e) => setHeroTagline(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Default Delivery Fee */}
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
              Standard Delivery Fee (₦)
            </label>
            <div className="relative">
              <input
                type="number"
                min={0}
                required
                value={deliveryFee}
                onChange={(e) => setDeliveryFee(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
              />
              <Truck className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Free Shipping Minimum Threshold */}
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
              Free Shipping Threshold (₦)
            </label>
            <div className="relative">
              <input
                type="number"
                min={0}
                required
                value={freeShippingThreshold}
                onChange={(e) => setFreeShippingThreshold(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
              />
              <DollarSign className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>
        </div>

        {/* Pickup Station Location */}
        <div>
          <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
            Customer Pick-Up Station Address
          </label>
          <div className="relative">
            <input
              type="text"
              required
              value={pickupAddress}
              onChange={(e) => setPickupAddress(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
            />
            <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {/* Submit */}
        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-[#06392f] hover:bg-[#042820] transition shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Storefront Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
