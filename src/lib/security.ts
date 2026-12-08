const ALLOWED_PAYMENT_HOSTS = new Set([
  'sandboxcashier.opaycheckout.com',
  'cashier.opaycheckout.com',
  ...((process.env.NEXT_PUBLIC_PAYMENT_HOSTS || '')
    .split(',')
    .map((host) => host.trim().toLowerCase())
    .filter(Boolean)),
]);

export function isSafeHttpsUrl(value: unknown, allowedHosts?: Set<string>): value is string {
  if (typeof value !== 'string' || !value.trim()) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && (!allowedHosts || allowedHosts.has(url.hostname.toLowerCase()));
  } catch {
    return false;
  }
}

export function isSafePaymentUrl(value: unknown): value is string {
  return isSafeHttpsUrl(value, ALLOWED_PAYMENT_HOSTS);
}

export function clearClientCaches(): void {
  if (typeof window === 'undefined') return;
  [
    'stwis_admin_products', 'stwis_admin_users', 'stwis_admin_orders',
    'stwis_admin_transactions', 'stwis_admin_partner_requests',
    'stwis_storefront_settings', 'stwis_notification_settings',
    'stwis_favorites',
  ].forEach((key) => window.localStorage.removeItem(key));
  Object.keys(window.localStorage)
    .filter((key) => key.startsWith('stwis_favorites_'))
    .forEach((key) => window.localStorage.removeItem(key));
}

export function clearClientCacheDatabase(): void {
  if (typeof window === 'undefined' || !window.indexedDB) return;
  window.indexedDB.deleteDatabase('stwis_app_db');
}

export function getConfiguredBackendUrl(): string {
  const value = process.env.NEXT_PUBLIC_BACKEND_URL;
  if (!value) throw new Error('NEXT_PUBLIC_BACKEND_URL is not configured');
  const url = new URL(value);
  if (url.protocol !== 'https:' || ['localhost', '127.0.0.1'].includes(url.hostname)) {
    throw new Error('NEXT_PUBLIC_BACKEND_URL must be an HTTPS production URL');
  }
  return url.origin;
}
