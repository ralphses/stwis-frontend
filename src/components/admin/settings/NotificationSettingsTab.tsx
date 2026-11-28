'use client';

import React, { useState, useEffect } from 'react';
import { Bell, Mail, AlertTriangle, MessageCircle, Save } from 'lucide-react';

interface NotificationSettingsTabProps {
  showToast: (msg: string) => void;
}

const STORAGE_KEY = 'stwis_notification_settings';

export const NotificationSettingsTab: React.FC<NotificationSettingsTabProps> = ({ showToast }) => {
  const [orderAlerts, setOrderAlerts] = useState(true);
  const [lowStockAlerts, setLowStockAlerts] = useState(true);
  const [lowStockThreshold, setLowStockThreshold] = useState(3);
  const [supportAlerts, setSupportAlerts] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem(STORAGE_KEY);
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          if (parsed.orderAlerts !== undefined) setOrderAlerts(parsed.orderAlerts);
          if (parsed.lowStockAlerts !== undefined) setLowStockAlerts(parsed.lowStockAlerts);
          if (parsed.lowStockThreshold !== undefined) setLowStockThreshold(parsed.lowStockThreshold);
          if (parsed.supportAlerts !== undefined) setSupportAlerts(parsed.supportAlerts);
        } catch {
          // Ignore
        }
      }
    }
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const payload = {
      orderAlerts,
      lowStockAlerts,
      lowStockThreshold,
      supportAlerts,
    };

    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    }

    setTimeout(() => {
      setSaving(false);
      showToast('Notification preferences saved');
    }, 400);
  };

  return (
    <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-2xs p-4 sm:p-7 space-y-6">
      {/* Tab Header Banner */}
      <div className="flex items-center gap-3.5 pb-6 border-b border-slate-100">
        <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center font-black text-xl shadow-2xs shrink-0">
          <Bell className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900">Notifications & Alerts</h3>
          <p className="text-xs text-slate-500">Manage real-time dispatch alerts, stock warnings, and team messages</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-4 sm:space-y-5 max-w-2xl">
        {/* Toggle 1: Order Alerts */}
        <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
          <div className="flex items-start gap-3">
            <Mail className="w-5 h-5 text-emerald-700 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs sm:text-sm font-bold text-slate-900">New Order Email Alerts</p>
              <p className="text-xs text-slate-500">Receive immediate email notices whenever a customer checks out.</p>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={orderAlerts}
              onChange={(e) => setOrderAlerts(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-9 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#06392f]"></div>
          </label>
        </div>

        {/* Toggle 2: Low Stock Warning */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs sm:text-sm font-bold text-slate-900">Low Stock Inventory Warnings</p>
                <p className="text-xs text-slate-500">Highlight devices when remaining inventory drops below threshold.</p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={lowStockAlerts}
                onChange={(e) => setLowStockAlerts(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#06392f]"></div>
            </label>
          </div>

          {lowStockAlerts && (
            <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">Stock Alert Threshold Quantity:</span>
              <input
                type="number"
                min={1}
                max={20}
                value={lowStockThreshold}
                onChange={(e) => setLowStockThreshold(Number(e.target.value))}
                className="w-16 bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-center font-bold text-slate-800"
              />
            </div>
          )}
        </div>

        {/* Toggle 3: Customer Support */}
        <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
          <div className="flex items-start gap-3">
            <MessageCircle className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs sm:text-sm font-bold text-slate-900">Customer Support Ticket Notifications</p>
              <p className="text-xs text-slate-500">Notify the team when a buyer submits a new warranty or trade-in ticket.</p>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={supportAlerts}
              onChange={(e) => setSupportAlerts(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-9 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#06392f]"></div>
          </label>
        </div>

        {/* Submit */}
        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-[#06392f] hover:bg-[#042820] transition shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Notification Preferences'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
