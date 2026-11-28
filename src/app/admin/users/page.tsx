'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { User } from '@/types';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminSignOutModal } from '@/components/admin/AdminSignOutModal';
import { UsersKpiCards } from '@/components/admin/UsersKpiCards';
import { UsersMobileList } from '@/components/admin/UsersMobileList';
import { UsersTable } from '@/components/admin/UsersTable';
import { UserFormModal, UserFormData } from '@/components/admin/UserFormModal';
import { UserDetailsModal } from '@/components/admin/UserDetailsModal';
import { AdminPagination } from '@/components/admin/AdminPagination';
import { UserDeleteModal } from '@/components/admin/UserDeleteModal';
import { 
  Users, UserPlus, Search, RefreshCw, Menu, LogOut, X, 
  SlidersHorizontal, CheckCircle2, Handshake, ShieldCheck 
} from 'lucide-react';
import Link from 'next/link';
import { isAdminRole, isSuperAdmin, canAccessAdminPage } from '@/lib/auth';
import { PartnerRequest } from '@/types';
import { PartnerRequestsTable } from '@/components/admin/PartnerRequestsTable';
import { PartnerDetailsModal } from '@/components/admin/PartnerDetailsModal';

const STORAGE_KEY = 'stwis_admin_users';
const ITEMS_PER_PAGE = 20;

export default function AdminUsersPage() {
  const router = useRouter();
  const { user, logout, isAuthenticated } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showSignOutModal, setShowSignOutModal] = useState(false);

  const isSuper = isSuperAdmin(user?.role);

  // Tab State: Users Directory vs Partner Requests
  const [currentTab, setCurrentTab] = useState<'users' | 'partner_requests'>('users');
  const [partnerRequests, setPartnerRequests] = useState<PartnerRequest[]>([]);
  const [selectedPartnerRequest, setSelectedPartnerRequest] = useState<PartnerRequest | null>(null);

  // Users Directory State
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Suspended'>('All');
  const [currentPage, setCurrentPage] = useState(1);

  // Modals State
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Auth Guard
  useEffect(() => {
    if (mounted) {
      if (!isAuthenticated || !user) {
        router.push('/admin/login');
      } else if (!isAdminRole(user.role)) {
        router.push('/admin/login?error=denied');
      } else if (!canAccessAdminPage(user, '/admin/users')) {
        router.push('/admin/dashboard?error=restricted');
      }
    }
  }, [isAuthenticated, user, router, mounted]);

  // Fetch users from Laravel backend API
  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await api.getAdminUsers();
      if (res.success && res.data && Array.isArray(res.data.users)) {
        setUsers(res.data.users);
        if (typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(res.data.users));
        }
        return;
      }
    } catch (err) {
      console.warn('API error fetching admin users:', err);
    } finally {
      setLoading(false);
    }

    if (typeof window !== 'undefined') {
      try {
        const cached = localStorage.getItem(STORAGE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed)) setUsers(parsed);
        }
      } catch {
        // ignore
      }
    }
  };

  const loadPartnerRequests = async () => {
    try {
      const res = await api.getPartnerRequests();
      if (res.success && res.data?.requests) {
        setPartnerRequests(res.data.requests);
      }
    } catch (err) {
      console.warn('Failed to load partner requests:', err);
    }
  };

  useEffect(() => {
    if (mounted && isAuthenticated) {
      loadUsers();
      loadPartnerRequests();
    }
  }, [mounted, isAuthenticated]);

  const saveUsersToStorage = (updated: User[]) => {
    setUsers(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    }
  };

  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification(null);
    }, 3000);
  };

  const handleSignOutConfirm = () => {
    logout();
    router.push('/admin/login');
  };

  // Add / Edit Handlers
  const handleOpenAdd = () => {
    if (!isSuper) {
      showToast('Access Denied: Only Super Admin can add users.');
      return;
    }
    setEditingUser(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEdit = (targetUser: User) => {
    setEditingUser(targetUser);
    setIsFormModalOpen(true);
  };

  const handleSaveUser = (formData: UserFormData) => {
    if (formData.id) {
      const target = users.find((u) => u.id === formData.id);
      const updated = users.map((u) => {
        if (u.id === formData.id) {
          return {
            ...u,
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            role: formData.role,
            status: formData.status,
            address: formData.address,
            permissions: formData.permissions,
          };
        }
        return u;
      });
      saveUsersToStorage(updated);
      showToast(`Updated account for ${formData.name}`);
      if (selectedUser && selectedUser.id === formData.id) {
        setSelectedUser({ ...selectedUser, ...formData });
      }

      if (target) {
        api.updateAdminUser(target.reference || target.id, {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          role: formData.role,
          status: formData.status,
          address: formData.address,
        }).catch((err) => console.warn('API update failed:', err));
      }
    } else {
      // Adding new user (Super Admin only)
      if (!isSuper) {
        showToast('Access Denied: Only Super Admin can add users.');
        return;
      }

      const newId = Date.now();
      const newUser: User = {
        id: newId,
        reference: `usr_${Math.floor(1000 + Math.random() * 9000)}`,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        role: formData.role,
        status: formData.status,
        address: formData.address,
        permissions: formData.permissions,
      };

      const updated = [newUser, ...users];
      saveUsersToStorage(updated);
      showToast(`Created ${formData.role} account for ${formData.name}`);
    }
  };

  const handleDeleteUser = (targetUser: User) => {
    if (user && (targetUser.id === user.id || targetUser.email === user.email)) {
      showToast('You cannot delete your own active account.');
      return;
    }
    setUserToDelete(targetUser);
  };

  const handleConfirmDelete = (targetUser: User) => {
    const updated = users.filter((u) => u.id !== targetUser.id);
    saveUsersToStorage(updated);
    api.deleteAdminUser(targetUser.reference || targetUser.id).catch(() => {});
    showToast(`Removed account for ${targetUser.name}`);
    if (selectedUser?.id === targetUser.id) setSelectedUser(null);
    setUserToDelete(null);
  };

  // Partner Approval / Rejection Handlers
  const handleApprovePartner = async (req: PartnerRequest) => {
    if (!isSuper) {
      showToast('Only Super Admin can approve partner applications');
      return;
    }

    try {
      await api.updatePartnerRequestStatus(req.reference, 'APPROVED');
      setPartnerRequests((prev) =>
        prev.map((r) => (r.reference === req.reference ? { ...r, status: 'APPROVED' } : r))
      );
      await loadUsers();
      showToast(`Approved partnership application for "${req.business_name}"! Partner account is active.`);
    } catch {
      showToast('Failed to update partner application');
    }
  };

  const handleRejectPartner = async (req: PartnerRequest) => {
    if (!isSuper) {
      showToast('Only Super Admin can reject partner applications');
      return;
    }

    try {
      await api.updatePartnerRequestStatus(req.reference, 'REJECTED');
      setPartnerRequests((prev) =>
        prev.map((r) => (r.reference === req.reference ? { ...r, status: 'REJECTED' } : r))
      );
      showToast(`Rejected partnership application for "${req.business_name}".`);
    } catch {
      showToast('Failed to update partner application');
    }
  };

  const handleToggleStatus = async (targetUser: User) => {
    const isCurrentlySuspended = (targetUser.status || '').toLowerCase() === 'suspended';
    const nextStatus = isCurrentlySuspended ? 'Active' : 'Suspended';

    const updated = users.map((u) => {
      if (u.id === targetUser.id) {
        return { ...u, status: nextStatus };
      }
      return u;
    });

    saveUsersToStorage(updated);
    showToast(`Account ${nextStatus === 'Active' ? 'activated' : 'suspended'}: ${targetUser.name}`);

    if (selectedUser && selectedUser.id === targetUser.id) {
      setSelectedUser({ ...selectedUser, status: nextStatus });
    }

    try {
      await api.toggleAdminUserStatus(targetUser.reference || targetUser.id);
    } catch (err) {
      console.warn('Failed to sync status toggle to API:', err);
    }
  };

  const handleChangeRole = async (targetUser: User, newRole: string) => {
    const updated = users.map((u) => {
      if (u.id === targetUser.id) {
        return { ...u, role: newRole };
      }
      return u;
    });

    saveUsersToStorage(updated);
    showToast(`Assigned ${newRole} role to ${targetUser.name}`);

    if (selectedUser && selectedUser.id === targetUser.id) {
      setSelectedUser({ ...selectedUser, role: newRole });
    }

    try {
      await api.updateAdminUser(targetUser.reference || targetUser.id, { role: newRole });
    } catch (err) {
      console.warn('Failed to sync role update to API:', err);
    }
  };

  // Filtered Users
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (roleFilter !== 'All') {
        const r = (u.role || 'Customer').toLowerCase();
        if (roleFilter === 'Customer' && r !== 'customer') return false;
        if (roleFilter === 'Partner' && !r.includes('partner')) return false;
        if (roleFilter === 'Admin' && r !== 'admin') return false;
        if (roleFilter === 'Super Admin' && !r.includes('super')) return false;
      }
      if (statusFilter !== 'All' && (u.status || 'Active').toLowerCase() !== statusFilter.toLowerCase()) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        return [u.name, u.email, u.phone, u.reference, u.address].some((val) => (val || '').toLowerCase().includes(q));
      }
      return true;
    });
  }, [users, roleFilter, statusFilter, searchQuery]);

  // Reset page when search or filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, roleFilter, statusFilter]);

  // Paginated 20 users per table page
  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredUsers.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredUsers, currentPage]);

  if (!mounted || !user || !isAdminRole(user.role)) return null;

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar Navigation */}
      <AdminSidebar
        user={user}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onSignOutClick={() => setShowSignOutModal(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top Header */}
        <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-4 sm:px-8 shrink-0">
          <div className="flex items-center gap-3">
            <button 
              className="md:hidden text-slate-600 hover:text-slate-900 p-2 rounded-xl hover:bg-slate-100 transition cursor-pointer"
              onClick={() => setIsSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-[#06392f] hidden sm:block" />
              <h1 className="font-bold text-slate-800 text-base sm:text-lg">Users & Roles</h1>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-6">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="text-right hidden sm:block">
                <p className="font-bold text-slate-800 text-xs">{user.name}</p>
                <p className="text-slate-500 text-[10px] capitalize">{(user.role || '').replace('_', ' ')}</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs sm:text-sm shrink-0">
                {user.name?.charAt(0)}
              </div>
              <button 
                onClick={() => setShowSignOutModal(true)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-1.5 rounded-xl text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200/80 transition shadow-2xs cursor-pointer group"
                title="Sign out of Admin Dashboard"
              >
                <LogOut className="w-3.5 h-3.5 text-rose-600 group-hover:text-rose-700 transition" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </div>
        </header>

        {/* Toast Notification */}
        {notification && (
          <div className="fixed top-18 right-4 sm:right-8 z-50 bg-[#06392f] text-white px-4 py-2.5 rounded-2xl shadow-xl flex items-center gap-2 text-xs font-medium animate-in slide-in-from-top-2 duration-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{notification}</span>
          </div>
        )}

        {/* Content Scroll Viewport */}
        <div className="p-3 sm:p-6 lg:p-8 flex-1 overflow-y-auto space-y-4 sm:space-y-6">
          {/* Top KPI Cards */}
          <UsersKpiCards users={users} />

          {/* Directory Navigation Tabs: Users Directory vs Partner Applications */}
          <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
            <button
              onClick={() => setCurrentTab('users')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                currentTab === 'users'
                  ? 'bg-[#06392f] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Users Directory</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                currentTab === 'users' ? 'bg-emerald-800 text-emerald-100' : 'bg-slate-200 text-slate-700'
              }`}>
                {users.length}
              </span>
            </button>

            <button
              onClick={() => setCurrentTab('partner_requests')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                currentTab === 'partner_requests'
                  ? 'bg-[#06392f] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Handshake className="w-4 h-4" />
              <span>Partnership Applications</span>
              {partnerRequests.filter((r) => r.status === 'PENDING').length > 0 && (
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-500 text-white font-bold animate-pulse">
                  {partnerRequests.filter((r) => r.status === 'PENDING').length} new
                </span>
              )}
            </button>
          </div>

          {/* Tab 1: Partnership Applications */}
          {currentTab === 'partner_requests' && (
            <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-xs p-4 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Partnership Applications</h3>
                  <p className="text-xs text-slate-500">
                    Review vendor applications submitted from the homepage to sell devices on Stwis.
                  </p>
                </div>
                <button
                  onClick={loadPartnerRequests}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Refresh</span>
                </button>
              </div>

              <PartnerRequestsTable
                requests={partnerRequests}
                isSuperAdmin={isSuper}
                onViewDetails={(req) => setSelectedPartnerRequest(req)}
                onApprove={handleApprovePartner}
                onReject={handleRejectPartner}
              />
            </div>
          )}

          {/* Tab 2: Users Directory */}
          {currentTab === 'users' && (
            <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden flex flex-col p-3 sm:p-6">
              {/* Toolbar: Search, Add User, Refresh */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4">
                {/* Search Bar */}
                <div className="relative flex-1">
                  <input
                    type="text"
                    placeholder="Search user name, email, phone, location..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-xs sm:text-sm rounded-xl pl-9 pr-8 py-2.5 outline-none focus:border-[#06392f] focus:bg-white transition"
                  />
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                      aria-label="Clear search"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2 self-stretch sm:self-auto justify-end">
                  <button
                    onClick={loadUsers}
                    disabled={loading}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200/80 rounded-xl transition cursor-pointer"
                    title="Refresh users directory"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                    <span className="hidden sm:inline">Refresh</span>
                  </button>

                  {/* Add User is exclusively reserved for Super Admin */}
                  {isSuper && (
                    <button
                      onClick={handleOpenAdd}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#06392f] hover:bg-[#042820] rounded-xl transition shadow-xs cursor-pointer"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>Add User</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Filters Row: Role Filter & Status Filter */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 pb-3 mb-2 border-b border-slate-100">
                {/* Role Filter Tabs */}
                <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 no-scrollbar">
                  {(['All', 'Customer', 'Partner', 'Admin', 'Super Admin'] as const).map((role) => {
                    const isActive = roleFilter === role;
                    const count = role === 'All'
                      ? users.length
                      : users.filter((u) => {
                          const r = (u.role || 'Customer').toLowerCase();
                          if (role === 'Customer') return r === 'customer';
                          if (role === 'Partner') return r.includes('partner');
                          if (role === 'Admin') return r === 'admin';
                          if (role === 'Super Admin') return r.includes('super');
                          return false;
                        }).length;

                    return (
                      <button
                        key={role}
                        onClick={() => setRoleFilter(role)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer flex items-center gap-1.5 shrink-0 ${
                          isActive
                            ? 'bg-[#06392f] text-white shadow-2xs font-bold'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
                        }`}
                      >
                        <span>{role === 'Customer' ? 'Customers' : role === 'Partner' ? 'Partners' : role === 'Admin' ? 'Admins' : role}</span>
                        <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                          isActive ? 'bg-emerald-800 text-emerald-100' : 'bg-slate-200 text-slate-700'
                        }`}>
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Status Filter Buttons */}
                <div className="flex items-center gap-1 self-end sm:self-auto text-xs">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 mr-1 hidden sm:inline" />
                  {(['All', 'Active', 'Suspended'] as const).map((status) => (
                    <button
                      key={status}
                      onClick={() => setStatusFilter(status)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                        statusFilter === status
                          ? 'bg-slate-800 text-white'
                          : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mobile Card List View */}
              <UsersMobileList
                users={paginatedUsers}
                canDelete={true}
                onSelectUser={setSelectedUser}
                onEditUser={handleOpenEdit}
                onToggleStatus={handleToggleStatus}
                onDeleteUser={handleDeleteUser}
              />

              {/* Desktop Table View */}
              <UsersTable
                users={paginatedUsers}
                canDelete={true}
                onSelectUser={setSelectedUser}
                onEditUser={handleOpenEdit}
                onToggleStatus={handleToggleStatus}
                onDeleteUser={handleDeleteUser}
              />

              {/* Table Pagination (20 items per page) */}
              <AdminPagination
                currentPage={currentPage}
                totalItems={filteredUsers.length}
                itemsPerPage={ITEMS_PER_PAGE}
                onPageChange={setCurrentPage}
                itemLabel="accounts"
              />
            </div>
          )}
        </div>
      </main>

      {/* Add / Edit User Modal */}
      <UserFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSave={handleSaveUser}
        initialData={editingUser}
      />

      {/* User Details Dossier Modal */}
      <UserDetailsModal
        user={selectedUser}
        isOpen={Boolean(selectedUser)}
        onClose={() => setSelectedUser(null)}
        onEdit={handleOpenEdit}
        onDelete={handleDeleteUser}
        onToggleStatus={handleToggleStatus}
        onChangeRole={handleChangeRole}
      />

      {/* Delete User Confirmation Modal */}
      <UserDeleteModal
        isOpen={Boolean(userToDelete)}
        user={userToDelete}
        onClose={() => setUserToDelete(null)}
        onConfirm={handleConfirmDelete}
      />

      {/* Sign Out Confirmation Modal */}
      <AdminSignOutModal
        isOpen={showSignOutModal}
        onClose={() => setShowSignOutModal(false)}
        onConfirm={handleSignOutConfirm}
      />

      {/* Partner Application Details Modal */}
      <PartnerDetailsModal
        request={selectedPartnerRequest}
        isOpen={Boolean(selectedPartnerRequest)}
        onClose={() => setSelectedPartnerRequest(null)}
        onApprove={(req) => {
          handleApprovePartner(req);
          setSelectedPartnerRequest(null);
        }}
        onReject={(req) => {
          handleRejectPartner(req);
          setSelectedPartnerRequest(null);
        }}
        isSuperAdmin={isSuper}
      />
    </div>
  );
}
