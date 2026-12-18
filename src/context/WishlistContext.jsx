import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiClient, unwrapData } from '../api/client';
import { mapProductFromApi } from '../api/mappers';
import { useAuth } from './AuthContext';

const WishlistContext = createContext(null);
const WISHLIST_KEY = 'dukatech_wishlist_v1';

export function WishlistProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const loadServerWishlist = useCallback(async () => {
    try {
      const res = await apiClient.get('/wishlist/');
      const rows = unwrapData(res) || [];
      setItems(rows.map((entry) => mapProductFromApi(entry.product)).filter(Boolean));
    } catch {
      // ignore if session expired
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadServerWishlist();
    } else {
      try {
        const saved = localStorage.getItem(WISHLIST_KEY);
        setItems(saved ? JSON.parse(saved) : []);
      } catch {
        setItems([]);
      }
    }
  }, [isAuthenticated, loadServerWishlist]);

  useEffect(() => {
    if (!isAuthenticated) {
      try {
        localStorage.setItem(WISHLIST_KEY, JSON.stringify(items));
      } catch {
        // ignore storage errors
      }
    }
  }, [items, isAuthenticated]);

  const isInWishlist = (id) => items.some((item) => item.id === id);

  const toggleWishlist = async (product) => {
    const exists = isInWishlist(product.id);
    if (isAuthenticated) {
      setItems((prev) =>
        exists ? prev.filter((item) => item.id !== product.id) : [...prev, product]
      );
      try {
        const res = await apiClient.post('/wishlist/toggle/', { product_id: product.id });
        const added = Boolean(unwrapData(res)?.added);
        loadServerWishlist();
        return added;
      } catch {
        loadServerWishlist();
        return exists;
      }
    }

    if (exists) {
      setItems((prev) => prev.filter((item) => item.id !== product.id));
      return false;
    }
    setItems((prev) => [...prev, product]);
    return true;
  };

  const removeFromWishlist = async (id) => {
    if (isAuthenticated) {
      setItems((prev) => prev.filter((item) => item.id !== id));
      try {
        await apiClient.post('/wishlist/toggle/', { product_id: id });
      } catch {
        loadServerWishlist();
      }
      return;
    }
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const clearWishlist = async () => {
    setItems([]);
    if (isAuthenticated) {
      try {
        await apiClient.delete('/wishlist/clear/');
      } catch {
        loadServerWishlist();
      }
    }
  };

  return (
    <WishlistContext.Provider
      value={{
        items,
        wishlistCount: items.length,
        isDrawerOpen,
        setIsDrawerOpen,
        openDrawer: () => setIsDrawerOpen(true),
        closeDrawer: () => setIsDrawerOpen(false),
        isInWishlist,
        toggleWishlist,
        removeFromWishlist,
        clearWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
