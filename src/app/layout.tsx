import type { Metadata } from 'next';
import './globals.css';
import { CartProvider } from '@/context/CartContext';
import { AuthProvider } from '@/context/AuthContext';
import { DeviceModalProvider } from '@/context/DeviceModalContext';
import { FavoritesProvider } from '@/context/FavoritesContext';
import { AuthModal } from '@/components/auth/AuthModal';
import { DeviceDetailsModal } from '@/components/product/DeviceDetailsModal';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';

export const metadata: Metadata = {
  title: 'Stwis - Quality Products. Better Prices. | UK Used Phones, Laptops & Desktops',
  description: 'Carefully selected UK-used phones, laptops, desktops and accessories — tested and ready for you in Nigeria with nationwide delivery and warranty.',
  icons: {
    icon: '/logo.png',
    shortcut: '/logo.png',
    apple: '/logo.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className="h-full scroll-smooth"
      suppressHydrationWarning
    >
      <body
        className="min-h-full flex flex-col bg-[#fcfdfd] text-slate-900 antialiased pb-16 md:pb-0"
        suppressHydrationWarning
      >
        <AuthProvider>
          <FavoritesProvider>
            <CartProvider>
              <DeviceModalProvider>
                <Navbar />
                <main className="flex-1">
                  {children}
                </main>
                <Footer />
                <MobileBottomNav />
                <AuthModal />
                <DeviceDetailsModal />
              </DeviceModalProvider>
            </CartProvider>
          </FavoritesProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
