'use client';

import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Coupon } from '@/types';
import { 
  Ticket, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  XCircle, 
  Search, 
  RefreshCw, 
  Percent, 
  ToggleLeft, 
  ToggleRight,
  Sparkles,
  Layers,
  Clock
} from 'lucide-react';

interface CouponsSettingsTabProps {
  showToast: (msg: string) => void;
}

export const CouponsSettingsTab: React.FC<CouponsSettingsTabProps> = ({ showToast }) => {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');

  // Add Coupon Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [code, setCode] = useState('');
  const [rate, setRate] = useState<number>(10);
  const [availableSlots, setAvailableSlots] = useState<number>(50);
  const [initialStatus, setInitialStatus] = useState<'ACTIVE' | 'CANCELED'>('ACTIVE');
  const [submitting, setSubmitting] = useState(false);

  // Toggling status loading map
  const [togglingRef, setTogglingRef] = useState<string | null>(null);

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const res = await api.getAdminCoupons();
      if (res.success && res.data && Array.isArray(res.data.coupons)) {
        setCoupons(res.data.coupons);
      }
    } catch (err) {
      console.warn('Failed to fetch coupons:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;

    setSubmitting(true);
    try {
      const res = await api.createAdminCoupon({
        code: code.trim().toUpperCase(),
        rate: Number(rate),
        available_slots: Number(availableSlots),
        status: initialStatus,
      });

      if (res.success) {
        showToast(`Coupon "${code.toUpperCase()}" created successfully!`);
        setCode('');
        setRate(10);
        setAvailableSlots(50);
        setShowAddModal(false);
        fetchCoupons();
      } else {
        alert(res.message || 'Failed to create coupon');
      }
    } catch (err) {
      console.error(err);
      alert('Error creating coupon');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (coupon: Coupon) => {
    const ref = coupon.reference || String(coupon.id);
    setTogglingRef(ref);

    // Optimistic UI update
    const isCurrentlyActive = coupon.status.toUpperCase() === 'ACTIVE';
    const newStatus = isCurrentlyActive ? 'CANCELED' : 'ACTIVE';

    setCoupons((prev) =>
      prev.map((c) => (c.reference === ref || String(c.id) === ref ? { ...c, status: newStatus } : c))
    );

    try {
      const res = await api.toggleAdminCouponStatus(ref);
      if (res.success) {
        showToast(`Coupon ${coupon.code} is now ${newStatus === 'ACTIVE' ? 'Active' : 'Deactivated'}`);
      } else {
        // Revert on error
        fetchCoupons();
        alert(res.message || 'Failed to toggle status');
      }
    } catch (err) {
      fetchCoupons();
      console.error(err);
      alert('Error updating coupon status');
    } finally {
      setTogglingRef(null);
    }
  };

  const handleDeleteCoupon = async (coupon: Coupon) => {
    if (!window.confirm(`Delete coupon "${coupon.code}" permanently?`)) return;

    try {
      const res = await api.deleteAdminCoupon(coupon.reference || coupon.id);
      if (res.success) {
        showToast(`Coupon "${coupon.code}" deleted.`);
        setCoupons((prev) => prev.filter((c) => c.id !== coupon.id && c.reference !== coupon.reference));
      } else {
        alert(res.message || 'Failed to delete coupon');
      }
    } catch (err) {
      console.error(err);
      alert('Error deleting coupon');
    }
  };

  const filteredCoupons = coupons.filter((c) => {
    const q = searchQuery.toLowerCase();
    const matchQuery = c.code.toLowerCase().includes(q);
    const isActive = c.status.toUpperCase() === 'ACTIVE';

    if (statusFilter === 'ACTIVE' && !isActive) return false;
    if (statusFilter === 'INACTIVE' && isActive) return false;

    return matchQuery;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Banner & Action */}
      <div className="bg-linear-to-r from-[#06392f] via-emerald-950 to-[#06392f] rounded-3xl p-6 text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-black tracking-tight">Coupons & Promo Codes Management</h2>
          <p className="text-xs text-emerald-200/80 max-w-xl mt-1">
            Create promotional discount codes for customers. Activate or deactivate coupons instantly with single-click switches.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white text-[#06392f] hover:bg-emerald-50 text-xs font-bold transition shadow-xs cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4 text-emerald-700" />
          <span>Add New Coupon</span>
        </button>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search coupon code (e.g. WELCOME10, BLACKFRIDAY)..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
            {(['ALL', 'ACTIVE', 'INACTIVE'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1 rounded-lg transition cursor-pointer text-xs ${
                  statusFilter === tab
                    ? 'bg-white text-slate-900 shadow-2xs font-bold'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {tab === 'ALL' ? 'All' : tab === 'ACTIVE' ? 'Active' : 'Deactivated'}
              </button>
            ))}
          </div>

          <button
            onClick={() => fetchCoupons()}
            disabled={loading}
            className="p-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200 transition cursor-pointer disabled:opacity-50"
            title="Refresh Coupons"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Coupons List / Table */}
      {loading ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-2xs">
          <RefreshCw className="w-8 h-8 text-emerald-800 animate-spin mx-auto mb-3" />
          <p className="text-xs text-slate-500 font-medium">Loading coupons...</p>
        </div>
      ) : filteredCoupons.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-2xs">
          <Ticket className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-800">No Coupons Found</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            {searchQuery ? `No coupons match "${searchQuery}".` : 'No promotional coupons created yet. Click "Add New Coupon" above.'}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">Coupon Code</th>
                  <th className="py-3.5 px-4">Discount Rate</th>
                  <th className="py-3.5 px-4">Usage Slots Left</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-center">Toggle State</th>
                  <th className="py-3.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCoupons.map((coupon) => {
                  const isActive = coupon.status.toUpperCase() === 'ACTIVE';
                  const isToggling = togglingRef === (coupon.reference || String(coupon.id));

                  return (
                    <tr key={coupon.id || coupon.reference} className="hover:bg-slate-50/70 transition">
                      {/* Code */}
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-emerald-50 text-[#06392f] flex items-center justify-center font-black">
                            <Ticket className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <span className="font-mono font-black text-slate-900 tracking-wider text-xs sm:text-sm">
                              {coupon.code}
                            </span>
                            <span className="block text-[10px] text-slate-400">
                              {coupon.reference.slice(0, 13)}...
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Rate */}
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1 font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200/60 text-xs">
                          <Percent className="w-3 h-3" />
                          <span>{coupon.rate}% OFF</span>
                        </span>
                      </td>

                      {/* Slots */}
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-slate-700">
                          {coupon.available_slots} uses available
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            isActive
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              : 'bg-slate-100 text-slate-600 border border-slate-200'
                          }`}
                        >
                          {isActive ? (
                            <>
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              <span>Active</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3 h-3 text-slate-400" />
                              <span>Deactivated</span>
                            </>
                          )}
                        </span>
                      </td>

                      {/* Toggle Active / Deactivate */}
                      <td className="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(coupon)}
                          disabled={isToggling}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer disabled:opacity-50 ${
                            isActive
                              ? 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200/60'
                              : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200/60'
                          }`}
                        >
                          {isActive ? (
                            <>
                              <ToggleRight className="w-4 h-4 text-rose-600" />
                              <span>Deactivate</span>
                            </>
                          ) : (
                            <>
                              <ToggleLeft className="w-4 h-4 text-emerald-600" />
                              <span>Activate</span>
                            </>
                          )}
                        </button>
                      </td>

                      {/* Delete */}
                      <td className="py-3.5 px-5 text-right">
                        <button
                          onClick={() => handleDeleteCoupon(coupon)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer"
                          title="Delete Coupon"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: Add New Coupon */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div 
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-[#06392f] flex items-center justify-center">
                  <Ticket className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 text-base">Add New Promo Coupon</h3>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateCoupon} className="space-y-4 text-xs sm:text-sm">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Coupon Code <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="e.g. WELCOME15, STWIS2026"
                  className="w-full font-mono uppercase bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-slate-900 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Discount Rate (%) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={100}
                    value={rate}
                    onChange={(e) => setRate(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-slate-900 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Available Slots <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={availableSlots}
                    onChange={(e) => setAvailableSlots(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-slate-900 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Initial Status
                </label>
                <select
                  value={initialStatus}
                  onChange={(e) => setInitialStatus(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-slate-900 focus:outline-none focus:border-[#06392f] focus:bg-white transition cursor-pointer"
                >
                  <option value="ACTIVE">Active (Can be used immediately)</option>
                  <option value="CANCELED">Deactivated (Draft / Paused)</option>
                </select>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-[#06392f] hover:bg-[#07473b] transition cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Creating...' : 'Create Coupon'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
