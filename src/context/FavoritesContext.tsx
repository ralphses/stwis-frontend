'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { Product } from '@/types';
import { useAuth } from '@/context/AuthContext';

interface FavoritesContextType {
  favorites: Product[];
  isFavorite: (productId: string) => boolean;
  toggleFavorite: (product: Product) => void;
  favoritesCount: number;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export const FavoritesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [favorites, setFavorites] = useState<Product[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const { user } = useAuth();

  // Load from local storage whenever the user changes or on mount
  useEffect(() => {
    setIsLoaded(false); // Reset loaded state while fetching new user's favorites
    try {
      const storageKey = user && user.reference ? `stwis_favorites_${user.reference}` : 'stwis_favorites';
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        setFavorites(JSON.parse(stored));
      } else {
        setFavorites([]); // Clear favorites if no stored data for this user
      }
    } catch (e) {
      console.error('Failed to load favorites from local storage');
      setFavorites([]);
    }
    setIsLoaded(true);
  }, [user]);

  // Save to local storage whenever favorites change
  useEffect(() => {
    if (isLoaded) {
      const storageKey = user && user.reference ? `stwis_favorites_${user.reference}` : 'stwis_favorites';
      localStorage.setItem(storageKey, JSON.stringify(favorites));
    }
  }, [favorites, isLoaded, user]);

  const isFavorite = (productId: string) => {
    return favorites.some((p) => p.reference === productId || String(p.id) === productId);
  };

  const toggleFavorite = (product: Product) => {
    setFavorites((prev) => {
      const exists = prev.some((p) => p.reference === product.reference || String(p.id) === String(product.id));
      if (exists) {
        return prev.filter((p) => p.reference !== product.reference && String(p.id) !== String(product.id));
      } else {
        return [...prev, product];
      }
    });
  };

  return (
    <FavoritesContext.Provider
      value={{
        favorites,
        isFavorite,
        toggleFavorite,
        favoritesCount: favorites.length,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error('useFavorites must be used within FavoritesProvider');
  return ctx;
};
