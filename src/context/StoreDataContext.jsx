import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { apiClient, unwrapData } from '../api/client';
import {
  mapBannerFromApi,
  mapCategoryTreeNode,
  mapContactInfoFromApi,
  mapShortcutCategory,
} from '../api/mappers';
import { MAIN_CATEGORIES as FALLBACK_CATEGORIES, SHORTCUT_CATEGORIES as FALLBACK_SHORTCUTS } from '../data/categories';
import { HERO_SLIDES as FALLBACK_HERO_SLIDES, PROMO_BENTO as FALLBACK_BENTO } from '../data/banners';

const StoreDataContext = createContext(null);

function normalizeHeroBanner(b) {
  const mapped = mapBannerFromApi(b);
  return {
    ...mapped,
    description: mapped.subtitle,
    ctaLink: mapped.ctaUrl,
  };
}

function normalizeBentoBanner(b) {
  const mapped = mapBannerFromApi(b);
  return {
    ...mapped,
    brand: mapped.eyebrow,
    ctaLink: mapped.ctaUrl,
  };
}

export function StoreDataProvider({ children }) {
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
  const [shortcuts, setShortcuts] = useState(FALLBACK_SHORTCUTS);
  const [heroSlides, setHeroSlides] = useState(FALLBACK_HERO_SLIDES);
  const [promoBento, setPromoBento] = useState(FALLBACK_BENTO);
  const [brands, setBrands] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const [contactInfo, setContactInfo] = useState(null);
  const [contactLoading, setContactLoading] = useState(true);
  const [contactError, setContactError] = useState(null);
  const lastContactFetchRef = useRef(0);
  const isMountedRef = useRef(true);

  const fetchContactInfo = useCallback(async ({ silent = false } = {}) => {
    if (!silent && isMountedRef.current) setContactLoading(true);
    lastContactFetchRef.current = Date.now();
    try {
      const res = await apiClient.get('/contact-info/');
      if (!isMountedRef.current) return;
      setContactInfo(mapContactInfoFromApi(unwrapData(res)));
      setContactError(null);
    } catch {
      if (!isMountedRef.current) return;
      setContactError('Unable to load contact details.');
    } finally {
      if (isMountedRef.current) {
        lastContactFetchRef.current = Date.now();
        if (!silent) setContactLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    fetchContactInfo();

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'hidden') return;
      if (Date.now() - lastContactFetchRef.current < 2000) return;
      fetchContactInfo({ silent: true });
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    return () => {
      isMountedRef.current = false;
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [fetchContactInfo]);

  useEffect(() => {
    let cancelled = false;
    async function loadStoreData() {
      try {
        const [catRes, shortRes, bannerRes, brandRes] = await Promise.all([
          apiClient.get('/categories/'),
          apiClient.get('/categories/shortcuts/'),
          apiClient.get('/banners/'),
          apiClient.get('/brands/'),
        ]);
        if (cancelled) return;

        const apiCats = (unwrapData(catRes) || []).map(mapCategoryTreeNode).filter(Boolean);
        if (apiCats.length > 0) setCategories(apiCats);

        const apiShorts = (unwrapData(shortRes) || []).map(mapShortcutCategory).filter(Boolean);
        if (apiShorts.length > 0) setShortcuts(apiShorts);

        const allBanners = unwrapData(bannerRes) || [];
        const hero = allBanners.filter((b) => b.placement === 'hero').map(normalizeHeroBanner);
        if (hero.length > 0) setHeroSlides(hero);

        const bentoRows = allBanners.filter((b) => b.placement === 'bento').map(normalizeBentoBanner);
        if (bentoRows.length > 0) {
          const bySlot = {};
          bentoRows.forEach((row) => {
            if (row.slotKey) bySlot[row.slotKey] = row;
          });
          setPromoBento({
            col1Top: bySlot.col1Top || bentoRows[0] || FALLBACK_BENTO.col1Top,
            col1Bottom: bySlot.col1Bottom || bentoRows[1] || FALLBACK_BENTO.col1Bottom,
            col2Center: bySlot.col2Center || bentoRows[2] || FALLBACK_BENTO.col2Center,
            col3Top: bySlot.col3Top || bentoRows[3] || FALLBACK_BENTO.col3Top,
            col3Bottom: bySlot.col3Bottom || bentoRows[4] || FALLBACK_BENTO.col3Bottom,
          });
        }

        const apiBrands = unwrapData(brandRes) || [];
        if (apiBrands.length > 0) setBrands(apiBrands);
      } catch {
        // retain fallback storefront config if API unavailable
      } finally {
        if (!cancelled) setIsLoaded(true);
      }
    }
    loadStoreData();
    return () => {
      cancelled = true;
    };
  }, []);

  const findCategoryBySlug = useCallback(
    (slug) => {
      if (!slug || slug === 'all') {
        return {
          id: 'all',
          name: 'All Products',
          slug: 'all',
          description:
            'Browse our complete electronics catalog across computing, cameras, networking, gaming, and home appliances.',
          parent: null,
        };
      }

      for (const main of categories) {
        if (main.slug === slug) {
          return { ...main, parent: null };
        }
        for (const sub of main.subcategories || []) {
          if (sub.slug === slug) {
            return {
              ...sub,
              id: sub.slug,
              description:
                sub.description ||
                `Explore top-rated ${sub.name.toLowerCase()} backed by local manufacturer warranty and nationwide courier delivery.`,
              parent: main,
            };
          }
          for (const leaf of sub.items || []) {
            if (leaf.slug === slug) {
              return {
                ...leaf,
                id: leaf.slug,
                description:
                  leaf.description ||
                  `Shop curated ${leaf.name} with verified performance specs and genuine warranty coverage.`,
                parent: main,
                subParent: sub,
              };
            }
          }
        }
      }
      return null;
    },
    [categories]
  );

  return (
    <StoreDataContext.Provider
      value={{
        categories,
        shortcuts,
        heroSlides,
        promoBento,
        brands,
        isLoaded,
        contactInfo,
        contactLoading,
        contactError,
        refreshContactInfo: fetchContactInfo,
        findCategoryBySlug,
      }}
    >
      {children}
    </StoreDataContext.Provider>
  );
}

export function useStoreData() {
  const ctx = useContext(StoreDataContext);
  if (!ctx) throw new Error('useStoreData must be used within StoreDataProvider');
  return ctx;
}
