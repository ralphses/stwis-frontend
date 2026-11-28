import { User } from '@/types';

export type AppRole = 'superadmin' | 'admin' | 'customer' | 'partner';

/** Normalise any role string to one of the four canonical roles. */
export function normalizeRole(role?: string | null): AppRole | null {
  if (!role) return null;
  const n = role.trim().toLowerCase().replace(/[\s-]/g, '_');
  if (n === 'super_admin' || n === 'superadmin') return 'superadmin';
  if (n === 'admin') return 'admin';
  if (n === 'partner') return 'partner';
  if (n === 'customer') return 'customer';
  return null;
}

/**
 * Returns the correct dashboard path for a given role.
 *  superadmin / admin  → /admin/dashboard
 *  partner             → /partner/dashboard
 *  customer (default)  → /dashboard
 */
export function getDashboardPath(role?: string | null): string {
  const r = normalizeRole(role);
  if (r === 'superadmin' || r === 'admin') return '/admin/dashboard';
  if (r === 'partner') return '/partner/dashboard';
  return '/dashboard';
}

/**
 * Checks whether a given role qualifies for Admin Portal access.
 */
export function isAdminRole(role?: string | null): boolean {
  const r = normalizeRole(role);
  return r === 'admin' || r === 'superadmin';
}

/** Checks whether a given role is 'superadmin'. */
export function isSuperAdmin(role?: string | null): boolean {
  return normalizeRole(role) === 'superadmin';
}

/** Checks whether a given role is 'partner'. */
export function isPartnerRole(role?: string | null): boolean {
  return normalizeRole(role) === 'partner';
}

/** Checks whether a user object has administrative privileges. */
export function isAdminUser(user?: User | null): boolean {
  if (!user) return false;
  return isAdminRole(user.role);
}

/** Available admin pages that can be delegated to an Admin */
export interface AdminPagePermission {
  id: string;
  path: string;
  label: string;
  description: string;
}

export const ADMIN_PAGES: AdminPagePermission[] = [
  { id: 'dashboard', path: '/admin/dashboard', label: 'Dashboard', description: 'Overview metrics & recent activity' },
  { id: 'orders', path: '/admin/orders', label: 'Orders', description: 'View and update customer orders' },
  { id: 'transactions', path: '/admin/transactions', label: 'Transactions', description: 'View payment transactions, settlements & gateway logs' },
  { id: 'products', path: '/admin/products', label: 'Products & Inventory', description: 'Manage device catalog & stock' },
  { id: 'reviews', path: '/admin/reviews', label: 'Customer Reviews', description: 'Moderate customer ratings & feedback' },
  { id: 'users', path: '/admin/users', label: 'Users Directory', description: 'View user profiles & customers' },
  { id: 'settings', path: '/admin/settings', label: 'Settings', description: 'System configurations' },
];

/** Default permissions given to a newly added Admin if not customized */
export const DEFAULT_ADMIN_PERMISSIONS = ['/admin/dashboard', '/admin/orders', '/admin/transactions', '/admin/products', '/admin/reviews'];

/**
 * Check if a user can access a specific admin path.
 * Super admin can access everything.
 * Admin can only access permitted pages.
 */
export function canAccessAdminPage(user?: User | null, path?: string): boolean {
  if (!user) return false;
  if (isSuperAdmin(user.role)) return true; // Super admin can do everything
  if (!isAdminRole(user.role)) return false;
  if (!path) return false;

  // If user has specific permissions set:
  if (Array.isArray(user.permissions) && user.permissions.length > 0) {
    const normalizedPath = path.trim().replace(/\/+$/, '');
    return user.permissions.some((permission) => permission.trim().replace(/\/+$/, '') === normalizedPath);
  }

  // Fail closed for legacy or unconfigured admin accounts.
  return false;
}

/**
 * Admin cannot delete anything on the app.
 * Only Super Admin has delete privileges.
 */
export function canDeleteAnything(userOrRole?: User | string | null): boolean {
  const role = typeof userOrRole === 'object' ? userOrRole?.role : userOrRole;
  return isSuperAdmin(role);
}

/**
 * Admin cannot add anyone on the app.
 * Only Super Admin can add users (Admins, Partners, Customers).
 */
export function canAddUser(userOrRole?: User | string | null): boolean {
  const role = typeof userOrRole === 'object' ? userOrRole?.role : userOrRole;
  return isSuperAdmin(role);
}

