'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { canAccessAdminPage, isAdminRole } from '@/lib/auth';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, isLoading } = useAuth();
  const isLoginPage = pathname === '/admin/login';

  useEffect(() => {
    if (isLoginPage || isLoading) return;
    if (!isAuthenticated || !user || !isAdminRole(user.role)) {
      router.replace('/admin/login?error=denied');
      return;
    }
    if (!canAccessAdminPage(user, pathname)) {
      router.replace('/admin/dashboard?error=restricted');
    }
  }, [isAuthenticated, isLoading, isLoginPage, pathname, router, user]);

  if (isLoginPage) return <>{children}</>;
  if (isLoading || !isAuthenticated || !user || !isAdminRole(user.role)) return null;
  if (!canAccessAdminPage(user, pathname)) return null;

  return <>{children}</>;
}
