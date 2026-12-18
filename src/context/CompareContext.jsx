import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiClient, unwrapData } from '../api/client';
import { mapProductFromApi } from '../api/mappers';

const CompareContext = createContext(null);
const COMPARE_KEY = 'dukatech_compare_v1';
const MAX_COMPARE = 4;

export function CompareProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(COMPARE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isLoadingCompare, setIsLoadingCompare] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(COMPARE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items]);

  const refreshComparison = useCallback(async (currentItems = items) => {
    if (!currentItems || currentItems.length === 0) return [];
    const uuidLike = currentItems
      .map((p) => p.id)
      .filter((id) => typeof id === 'string' && /^[0-9a-f-]{36}$/i.test(id));
    const slugs = currentItems
      .filter((p) => !uuidLike.includes(p.id) && p.slug)
      .map((p) => p.slug);

    if (uuidLike.length === 0 && slugs.length === 0) return currentItems;

    setIsLoadingCompare(true);
    try {
      const params = {};
      if (uuidLike.length > 0) params.ids = uuidLike.join(',');
      if (slugs.length > 0) params.slugs = slugs.join(',');
      const res = await apiClient.get('/products/compare/', { params });
      const liveItems = (unwrapData(res) || []).map(mapProductFromApi);
      if (liveItems.length > 0) {
        setItems(liveItems);
      }
      return liveItems;
    } catch {
      return currentItems;
    } finally {
      setIsLoadingCompare(false);
    }
  }, []);

  const isInCompare = (id) => items.some((item) => item.id === id);

  const toggleCompare = (product) => {
    if (isInCompare(product.id)) {
      setItems((prev) => prev.filter((item) => item.id !== product.id));
      return { added: false, limitReached: false };
    }
    if (items.length >= MAX_COMPARE) {
      return { added: false, limitReached: true };
    }
    setItems((prev) => [...prev, product]);
    return { added: true, limitReached: false };
  };

  const removeFromCompare = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCompare = () => setItems([]);

  return (
    <CompareContext.Provider
      value={{
        items,
        compareCount: items.length,
        maxCompare: MAX_COMPARE,
        isLoadingCompare,
        isDrawerOpen,
        setIsDrawerOpen,
        openDrawer: () => setIsDrawerOpen(true),
        closeDrawer: () => setIsDrawerOpen(false),
        refreshComparison,
        isInCompare,
        toggleCompare,
        removeFromCompare,
        clearCompare,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error('useCompare must be used within CompareProvider');
  return ctx;
}
