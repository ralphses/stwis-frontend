'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { CartItem, Product } from '@/types';
import { api } from '@/lib/api';

interface CartContextType {
  cartItems: CartItem[];
  cartCount: number;
  cartTotal: number;
  isLoading: boolean;
  addToCart: (product: Product, quantity?: number) => Promise<boolean>;
  removeFromCart: (productReference: string) => Promise<boolean>;
  updateQuantity: (productReference: string, quantity: number) => Promise<boolean>;
  clearCart: () => Promise<boolean>;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartCount, setCartCount] = useState<number>(0);
  const [cartTotal, setCartTotal] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Safe numeric price parser
  const parsePrice = (price: unknown): number => {
    if (typeof price === 'number') return isNaN(price) ? 0 : price;
    if (!price) return 0;
    const cleaned = String(price).replace(/[^0-9.]/g, '');
    const parsed = parseFloat(cleaned);
    return isNaN(parsed) ? 0 : parsed;
  };

  // Load cart from backend or localStorage
  const refreshCart = async () => {
    try {
      setIsLoading(true);
      const res = await api.getCart();
      if (res.success && res.data && Array.isArray(res.data.items) && res.data.items.length > 0) {
        setCartItems(res.data.items);
        setCartCount(res.data.count || res.data.items.reduce((acc, item) => acc + item.quantity, 0));
        setCartTotal(Number(res.data.total) || 0);
        localStorage.setItem('stwis_local_cart', JSON.stringify(res.data.items));
      } else if (!res.success || !res.data || !Array.isArray(res.data.items)) {
        // Fallback to local storage if API backend is idle or errors
        const local = localStorage.getItem('stwis_local_cart');
        if (local) {
          const parsed: CartItem[] = JSON.parse(local);
          setCartItems(parsed);
          setCartCount(parsed.reduce((acc, item) => acc + item.quantity, 0));
          setCartTotal(parsed.reduce((acc, item) => acc + (item.subtotal || 0), 0));
        }
      } else {
        // Backend returned empty list, but check if local guest cart has items
        const local = localStorage.getItem('stwis_local_cart');
        if (local) {
          try {
            const parsed: CartItem[] = JSON.parse(local);
            if (parsed.length > 0) {
              setCartItems(parsed);
              setCartCount(parsed.reduce((acc, item) => acc + item.quantity, 0));
              setCartTotal(parsed.reduce((acc, item) => acc + (item.subtotal || 0), 0));
              return;
            }
          } catch {
            // Ignore parse error
          }
        }
        setCartItems([]);
        setCartCount(0);
        setCartTotal(0);
      }
    } catch {
      const local = localStorage.getItem('stwis_local_cart');
      if (local) {
        try {
          const parsed: CartItem[] = JSON.parse(local);
          setCartItems(parsed);
          setCartCount(parsed.reduce((acc, item) => acc + item.quantity, 0));
          setCartTotal(parsed.reduce((acc, item) => acc + (item.subtotal || 0), 0));
        } catch {
          // Ignore
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshCart();
  }, []);

  // Save local fallback on cart update
  const syncLocal = (items: CartItem[]) => {
    setCartItems(items);
    const count = items.reduce((acc, item) => acc + item.quantity, 0);
    const total = items.reduce((acc, item) => acc + (item.subtotal || 0), 0);
    setCartCount(count);
    setCartTotal(total);
    localStorage.setItem('stwis_local_cart', JSON.stringify(items));
  };

  const addToCart = async (product: Product, quantity = 1): Promise<boolean> => {
    try {
      if (!product || !Number.isInteger(quantity) || quantity < 1) return false;
      const ref = product.reference || String(product.id);
      const price = parsePrice(product.price);

      // Local optimistic update
      const existingIdx = cartItems.findIndex((i) => (i.product?.reference || String(i.product?.id)) === ref);

      let updated: CartItem[];
      const existingQuantity = existingIdx > -1 ? cartItems[existingIdx].quantity : 0;
      const requestedQuantity = existingQuantity + quantity;
      const availableQuantity = Number(product.quantity);
      if (!Number.isFinite(availableQuantity) || availableQuantity <= 0 || requestedQuantity > availableQuantity) {
        return false;
      }
      if (existingIdx > -1) {
        updated = cartItems.map((item, idx) => {
          if (idx === existingIdx) {
            const newQty = item.quantity + quantity;
            return { ...item, quantity: newQty, subtotal: newQty * price };
          }
          return item;
        });
      } else {
        updated = [...cartItems, { product, quantity, subtotal: quantity * price }];
      }
      if (product.reference) {
        const response = await api.addToCart(product.reference, quantity);
        if (!response.success) return false;
      }

      syncLocal(updated);

      return true;
    } catch (err) {
      console.error('Error adding to cart:', err);
      return false;
    }
  };

  const removeFromCart = async (productReference: string): Promise<boolean> => {
    try {
      const updated = cartItems.filter((i) => (i.product?.reference || String(i.product?.id)) !== productReference);
      syncLocal(updated);
      try {
        await api.removeFromCart(productReference);
      } catch (apiErr) {
        console.warn('Backend cart remove notice:', apiErr);
      }
      return true;
    } catch {
      return false;
    }
  };

  const updateQuantity = async (productReference: string, quantity: number): Promise<boolean> => {
    try {
      if (quantity <= 0) {
        return removeFromCart(productReference);
      }
      const currentItem = cartItems.find((item) => (item.product?.reference || String(item.product?.id)) === productReference);
      const availableQuantity = Number(currentItem?.product?.quantity);
      if (currentItem && (!Number.isFinite(availableQuantity) || availableQuantity <= 0 || quantity > availableQuantity)) return false;
      const updated = cartItems.map((item) => {
        if ((item.product?.reference || String(item.product?.id)) === productReference) {
          const price = parsePrice(item.product?.price);
          return { ...item, quantity, subtotal: quantity * price };
        }
        return item;
      });
      const quantities = Object.fromEntries(updated.map((item) => [item.product.reference, item.quantity]));
      const response = await api.updateCart(quantities);
      if (!response.success) return false;
      syncLocal(updated);
      return true;
    } catch {
      return false;
    }
  };

  const clearCart = async (): Promise<boolean> => {
    try {
      syncLocal([]);
      try {
        await api.clearCart();
      } catch (apiErr) {
        console.warn('Backend cart clear notice:', apiErr);
      }
      return true;
    } catch {
      return false;
    }
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        cartTotal,
        isLoading,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
