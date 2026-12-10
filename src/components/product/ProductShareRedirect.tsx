'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface ProductShareRedirectProps {
  reference: string;
}

export function ProductShareRedirect({ reference }: ProductShareRedirectProps) {
  const router = useRouter();

  useEffect(() => {
    router.replace(`/shop?product=${encodeURIComponent(reference)}`);
  }, [reference, router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6 text-center">
      <p className="text-sm font-medium text-slate-600">Opening product…</p>
    </main>
  );
}
