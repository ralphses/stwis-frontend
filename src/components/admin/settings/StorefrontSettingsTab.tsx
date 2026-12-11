'use client';

import React, { useEffect, useState } from 'react';
import { Store, MessageSquare, Truck, DollarSign, MapPin, Save, CheckCircle2 } from 'lucide-react';
import { api } from '@/lib/api';

interface StorefrontSettingsTabProps {
  showToast: (msg: string) => void;
  isSuperAdmin?: boolean;
}

export const StorefrontSettingsTab: React.FC<StorefrontSettingsTabProps> = ({ showToast, isSuperAdmin = false }) => {
  const [storeName, setStoreName] = useState('STWIS Enterprise');
  const [heroTagline, setHeroTagline] = useState('Certified UK Used Phones & Laptops with 90-Day Warranty');
  const [whatsappNumber, setWhatsappNumber] = useState('+234 803 771 9922');
  const [whatsappSupportNumber, setWhatsappSupportNumber] = useState('');
  const [supportEmail, setSupportEmail] = useState('sales@stwis.com');
  const [deliveryFee, setDeliveryFee] = useState<number>(5000);
  const [freeShippingThreshold, setFreeShippingThreshold] = useState<number>(1000000);
  const [pickupAddress, setPickupAddress] = useState('14 Admiralty Way, Lekki Phase 1, Lagos, Nigeria');
  const [paymentChannels, setPaymentChannels] = useState({
    opay: true,
    nine_psb: false,
    on_delivery: true,
    whatsapp: true,
  });
  const [saving, setSaving] = useState(false);
  const [socialProviders, setSocialProviders] = useState({
    google: { enabled: false, configured: false },
    facebook: { enabled: false, configured: false },
  });

  useEffect(() => {
    api.getWhatsappConfig().then((res) => {
      if (res.success && res.data?.phone) setWhatsappNumber(res.data.phone);
      if (res.success && res.data?.channels) setPaymentChannels(res.data.channels);
    }).catch(() => undefined);
    api.getAdminSocialProviders().then((res) => {
      if (res.success && res.data?.providers) setSocialProviders(res.data.providers);
    }).catch(() => undefined);
    if (isSuperAdmin) {
      api.getAdminSupportSettings().then((res) => {
        if (res.success && res.data?.whatsapp_support_number) setWhatsappSupportNumber(res.data.whatsapp_support_number);
      }).catch(() => undefined);
    }
  }, [isSuperAdmin]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const [storefrontResponse, socialResponse, supportResponse] = await Promise.all([
        api.updateStorefrontSettings({ whatsapp_order_number: whatsappNumber, payment_channels: paymentChannels }),
        api.updateSocialProviders({
          google: socialProviders.google.enabled,
          facebook: socialProviders.facebook.enabled,
        }),
        ...(isSuperAdmin ? [api.updateAdminSupportSettings({ whatsapp_support_number: whatsappSupportNumber })] : [Promise.resolve({ success: true } as any)]),
      ]);
      if (!storefrontResponse.success) {
        showToast(storefrontResponse.message || 'Unable to save storefront settings');
      } else if (!socialResponse.success) {
        showToast(socialResponse.message || 'Unable to save social login settings');
      } else if (!supportResponse.success) {
        showToast(supportResponse.message || 'Unable to save WhatsApp support settings');
      } else {
        showToast('Storefront and social login settings saved successfully');
      }
      const refreshed = await api.getAdminSocialProviders();
      if (refreshed.success && refreshed.data?.providers) setSocialProviders(refreshed.data.providers);
    } catch {
      showToast('Unable to save storefront settings');
    } finally {
      setSaving(false);
    }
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
              WhatsApp Order Number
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

        {isSuperAdmin && (
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
              WhatsApp Support Number <span className="normal-case font-normal text-slate-500">(Super Admin only)</span>
            </label>
            <div className="relative">
              <input
                type="text"
                value={whatsappSupportNumber}
                onChange={(e) => setWhatsappSupportNumber(e.target.value)}
                placeholder="+234 803 771 9922"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
              />
            </div>
            <p className="mt-1.5 text-[11px] text-slate-500">Customers and partners will use this number for WhatsApp support.</p>
          </div>
        )}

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

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
          <div className="mb-4">
            <h4 className="text-sm font-bold text-slate-900">Checkout payment channels</h4>
            <p className="text-xs text-slate-500 mt-1">Turn channels on or off. Customers will only see enabled channels.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              ['opay', 'OPay Secure Checkout'],
              ['nine_psb', '9PSB Secure Checkout'],
              ['on_delivery', 'Pay on delivery'],
              ['whatsapp', 'Checkout via WhatsApp'],
            ].map(([key, label]) => (
              <label key={key} className="flex items-center gap-3 rounded-xl bg-white border border-slate-200 px-3 py-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={paymentChannels[key as keyof typeof paymentChannels]}
                  onChange={(e) => setPaymentChannels((current) => ({ ...current, [key]: e.target.checked }))}
                  className="h-4 w-4 accent-[#06392f]"
                />
                <span className="text-xs font-semibold text-slate-800">{label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
          <div className="mb-4">
            <h4 className="text-sm font-bold text-slate-900">Social login providers</h4>
            <p className="text-xs text-slate-500 mt-1">Choose which configured social sign-in options customers can use.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(['google', 'facebook'] as const).map((provider) => {
              const setting = socialProviders[provider];
              const label = provider === 'google' ? 'Google' : 'Facebook';
              return (
                <label key={provider} className={`rounded-xl bg-white border border-slate-200 px-3 py-3 ${setting.configured ? 'cursor-pointer' : 'opacity-60'}`}>
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={setting.enabled}
                      disabled={!setting.configured}
                      onChange={(e) => setSocialProviders((current) => ({
                        ...current,
                        [provider]: { ...current[provider], enabled: e.target.checked },
                      }))}
                      className="h-4 w-4 accent-[#06392f]"
                    />
                    <span className="text-xs font-semibold text-slate-800">{label}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-2 ml-7">
                    {setting.configured ? 'OAuth credentials configured' : 'Configure OAuth credentials before enabling'}
                  </p>
                </label>
              );
            })}
          </div>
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
