'use client';

import React, { useState, useEffect } from 'react';
import { X, UserPlus, Save, Mail, User as UserIcon, Phone, MapPin, Shield, Handshake } from 'lucide-react';
import { User } from '@/types';
import { ADMIN_PAGES, DEFAULT_ADMIN_PERMISSIONS } from '@/lib/auth';

export interface UserFormData {
  id?: number;
  reference?: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  status: string;
  address?: string;
  permissions?: string[];
}

interface UserFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: UserFormData) => void;
  initialData?: User | null;
}

export const UserFormModal: React.FC<UserFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
}) => {
  const isEditing = Boolean(initialData);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('Customer');
  const [status, setStatus] = useState('Active');
  const [address, setAddress] = useState('');
  const [permissions, setPermissions] = useState<string[]>(DEFAULT_ADMIN_PERMISSIONS);

  useEffect(() => {
    if (initialData) {
      setName(initialData.name || '');
      setEmail(initialData.email || '');
      setPhone(initialData.phone || '');
      setRole(initialData.role || 'Customer');
      setStatus(initialData.status || 'Active');
      setAddress(initialData.address || '');
      setPermissions(
        Array.isArray(initialData.permissions) && initialData.permissions.length > 0
          ? initialData.permissions
          : DEFAULT_ADMIN_PERMISSIONS
      );
    } else {
      setName('');
      setEmail('');
      setPhone('');
      setRole('Customer');
      setStatus('Active');
      setAddress('');
      setPermissions(DEFAULT_ADMIN_PERMISSIONS);
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    onSave({
      id: initialData?.id,
      reference: initialData?.reference,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim() || undefined,
      role,
      status,
      address: address.trim() || undefined,
      permissions: role === 'Admin' ? permissions : undefined,
    });

    onClose();
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-xl shadow-2xl border border-slate-100 overflow-hidden max-h-[94vh] sm:max-h-[90vh] flex flex-col animate-in slide-in-from-bottom sm:slide-in-from-bottom-0 sm:zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Grab Handle */}
        <div className="w-12 h-1 bg-slate-300 rounded-full mx-auto mt-2.5 mb-1 sm:hidden shrink-0" />

        {/* Modal Header */}
        <div className="p-4 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/70 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-[#06392f] flex items-center justify-center font-bold">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                {isEditing ? 'Edit User Profile' : 'Add New User'}
              </h2>
              <p className="text-xs text-slate-400">
                {isEditing ? 'Update account credentials and permission levels' : 'Create an administrative or customer account'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-xl transition cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 overflow-y-auto space-y-4 sm:space-y-5 flex-1 text-slate-700">
          {/* Full Name */}
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
              Full Name <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Babatunde Fashola"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
              />
              <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Email Address */}
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
              Email Address <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. customer@example.com"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
              />
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Phone Number */}
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
              Phone Number
            </label>
            <div className="relative">
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. +234 803 123 4567"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
              />
              <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Role & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
                Role & Access Level
              </label>
              <div className="relative">
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#06392f] focus:bg-white transition cursor-pointer"
                >
                  <option value="Customer">Customer</option>
                  <option value="Partner">Partner (Device Vendor)</option>
                  <option value="Admin">Admin</option>
                  <option value="Super Admin">Super Admin</option>
                </select>
                <Shield className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
                Account Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#06392f] focus:bg-white transition cursor-pointer"
              >
                <option value="Active">Active</option>
                <option value="Suspended">Suspended</option>
              </select>
            </div>
          </div>

          {/* Role Specific Explanations & Permission Checklist */}
          {role === 'Admin' && (
            <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-4 space-y-3 animate-in fade-in duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    Admin Page Permissions
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Choose the specific pages this admin is allowed to access
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPermissions(ADMIN_PAGES.map((p) => p.path))}
                    className="text-[10px] font-semibold text-[#06392f] hover:underline cursor-pointer"
                  >
                    Select All
                  </button>
                  <span className="text-slate-300">|</span>
                  <button
                    type="button"
                    onClick={() => setPermissions([])}
                    className="text-[10px] font-semibold text-rose-600 hover:underline cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div className="space-y-1.5 pt-1">
                {ADMIN_PAGES.map((page) => {
                  const isChecked = permissions.includes(page.path);
                  return (
                    <label
                      key={page.id}
                      className={`flex items-start gap-2.5 p-2 rounded-xl border transition cursor-pointer text-xs ${
                        isChecked
                          ? 'bg-emerald-50/70 border-emerald-300 text-slate-900'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setPermissions([...permissions, page.path]);
                          } else {
                            setPermissions(permissions.filter((p) => p !== page.path));
                          }
                        }}
                        className="mt-0.5 rounded text-[#06392f] focus:ring-[#06392f]"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-slate-800">{page.label}</span>
                          <span className="text-[10px] font-mono text-slate-400">({page.path})</span>
                        </div>
                        <p className="text-[10px] text-slate-500">{page.description}</p>
                      </div>
                    </label>
                  );
                })}
              </div>

              <div className="text-[11px] text-slate-500 bg-amber-50/70 border border-amber-200/80 rounded-xl p-2.5">
                Note: Regular Admins cannot delete any items and cannot create new users.
              </div>
            </div>
          )}

          {role === 'Partner' && (
            <div className="bg-amber-50/80 border border-amber-200/80 rounded-2xl p-3 text-xs text-amber-900 flex items-start gap-2.5 animate-in fade-in duration-200">
              <Handshake className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Partner Account:</span> Verified business partner. Can log into the Partner Portal to upload devices and products for sale across Stwis storefront.
              </div>
            </div>
          )}

          {role === 'Super Admin' && (
            <div className="bg-purple-50/80 border border-purple-200/80 rounded-2xl p-3 text-xs text-purple-900 flex items-start gap-2.5 animate-in fade-in duration-200">
              <Shield className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Super Admin:</span> Full administrative access. Can add customers, partners, and admins, set page access permissions, sell devices, and perform system deletions.
              </div>
            </div>
          )}

          {/* Default Address */}
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
              Default Shipping / Billing Address
            </label>
            <div className="relative">
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. 18 Victoria Island, Lagos"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#06392f] focus:bg-white transition"
              />
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Modal Actions */}
          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-[#06392f] hover:bg-[#042820] transition shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{isEditing ? 'Save Changes' : 'Create Account'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
