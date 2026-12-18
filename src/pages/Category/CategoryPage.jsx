import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ChevronDown,
  ChevronRight,
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { apiClient, unwrapData } from '../../api/client';
import { mapProductFromApi } from '../../api/mappers';
import { useStoreData } from '../../context/StoreDataContext';
import ProductCard from '../../components/ProductCard/ProductCard';
import ProductCarousel from '../../components/ProductCarousel/ProductCarousel';
import ProductSkeleton from '../../components/ProductSkeleton';
import QuickViewModal from '../../components/QuickView/QuickViewModal';
import { formatShortPrice } from '../../utils/formatters';

export default function CategoryPage({ mode = 'catalog' }) {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories: mainCategories, findCategoryBySlug } = useStoreData();

  const urlQuery = searchParams.get('q') || '';
  const urlSaleOnly = searchParams.get('sale') === 'true';

  const [localSearch, setLocalSearch] = useState(urlQuery);
  const [debouncedSearch, setDebouncedSearch] = useState(urlQuery);
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [selectedSubcats, setSelectedSubcats] = useState([]);
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [onlyOnSale, setOnlyOnSale] = useState(urlSaleOnly);
  const [minRating, setMinRating] = useState(0);
  const [brandSearch, setBrandSearch] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [perPage, setPerPage] = useState(12);
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [mobileCatsOpen, setMobileCatsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ count: 0, page: 1, total_pages: 1 });
  const [bestsellerProducts, setBestsellerProducts] = useState([]);
  const [facets, setFacets] = useState({
    brands: [],
    subcategories: [],
    max_price: 350000,
  });
  const [priceRange, setPriceRange] = useState([0, 350000]);
  const [appliedPriceRange, setAppliedPriceRange] = useState([0, 350000]);

  const categoryInfo = useMemo(
    () => (mode === 'search' ? null : findCategoryBySlug(slug || 'all')),
    [mode, slug, findCategoryBySlug]
  );

  useEffect(() => {
    setLocalSearch(urlQuery);
    setDebouncedSearch(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(localSearch), 220);
    return () => clearTimeout(timer);
  }, [localSearch]);

  useEffect(() => {
    const timer = setTimeout(() => setAppliedPriceRange(priceRange), 180);
    return () => clearTimeout(timer);
  }, [priceRange]);

  useEffect(() => {
    setOnlyOnSale(urlSaleOnly);
  }, [urlSaleOnly]);

  // Reset selections when navigating to a new category/search scope & load facets
  useEffect(() => {
    setSelectedBrands([]);
    setSelectedSubcats([]);
    setPage(1);

    let cancelled = false;
    async function loadFacets() {
      const params = {};
      if (slug && slug !== 'all' && mode !== 'search') {
        params.category = slug;
      }
      const q = (mode === 'search' ? urlQuery : debouncedSearch).trim();
      if (q) params.q = q;

      try {
        const res = await apiClient.get('/products/facets/', { params });
        if (cancelled) return;
        const data = unwrapData(res) || {};
        const maxBound = Math.max(Number(data.max_price) || 0, 350000);
        setFacets({
          brands: data.brands || [],
          subcategories: data.subcategories || [],
          max_price: maxBound,
        });
        setPriceRange([0, maxBound]);
        setAppliedPriceRange([0, maxBound]);
      } catch {
        // retain existing facet bounds on error
      }
    }
    loadFacets();
    return () => {
      cancelled = true;
    };
  }, [slug, mode, urlQuery, debouncedSearch]);

  // Fetch filtered + paginated products
  useEffect(() => {
    let cancelled = false;
    async function loadProducts() {
      setIsLoading(true);
      const params = {
        page,
        page_size: perPage,
        ordering: sortBy,
      };
      if (slug && slug !== 'all' && mode !== 'search') {
        params.category = slug;
      }
      const q = (mode === 'search' ? urlQuery : debouncedSearch).trim();
      if (q) params.q = q;
      if (selectedBrands.length > 0) params.brand = selectedBrands.join(',');
      if (selectedSubcats.length > 0) params.subcategory = selectedSubcats.join(',');
      if (onlyInStock) params.in_stock = true;
      if (onlyOnSale) params.on_sale = true;
      if (minRating > 0) params.min_rating = minRating;
      if (appliedPriceRange[0] > 0) params.min_price = appliedPriceRange[0];
      if (appliedPriceRange[1] < facets.max_price) params.max_price = appliedPriceRange[1];

      try {
        const res = await apiClient.get('/products/', { params });
        if (cancelled) return;
        const data = unwrapData(res) || {};
        setProducts((data.items || []).map(mapProductFromApi));
        setPagination(data.pagination || { count: 0, page: 1, total_pages: 1 });
      } catch {
        if (!cancelled) {
          setProducts([]);
          setPagination({ count: 0, page: 1, total_pages: 1 });
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    loadProducts();
    return () => {
      cancelled = true;
    };
  }, [
    slug,
    mode,
    urlQuery,
    debouncedSearch,
    selectedBrands,
    selectedSubcats,
    onlyInStock,
    onlyOnSale,
    minRating,
    appliedPriceRange,
    facets.max_price,
    sortBy,
    perPage,
    page,
  ]);

  useEffect(() => {
    let cancelled = false;
    apiClient
      .get('/products/', { params: { is_bestseller: true, page_size: 8 } })
      .then((res) => {
        if (!cancelled) {
          setBestsellerProducts((unwrapData(res)?.items || []).map(mapProductFromApi));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const maxAvailablePrice = facets.max_price || 350000;
  const availableBrands = useMemo(
    () =>
      (facets.brands || []).filter((b) =>
        b.name.toLowerCase().includes(brandSearch.toLowerCase())
      ),
    [facets.brands, brandSearch]
  );
  const availableSubcats = facets.subcategories || [];

  const totalPages = Math.max(1, pagination.total_pages || 1);
  const currentPage = Math.min(page, totalPages);
  const totalCount = pagination.count ?? products.length;

  const toggleBrand = (brandName) => {
    setPage(1);
    setSelectedBrands((prev) =>
      prev.includes(brandName) ? prev.filter((b) => b !== brandName) : [...prev, brandName]
    );
  };

  const toggleSubcat = (subName) => {
    setPage(1);
    setSelectedSubcats((prev) =>
      prev.includes(subName) ? prev.filter((s) => s !== subName) : [...prev, subName]
    );
  };

  const resetAllFilters = () => {
    setSelectedBrands([]);
    setSelectedSubcats([]);
    setOnlyInStock(false);
    setOnlyOnSale(false);
    setMinRating(0);
    setPriceRange([0, maxAvailablePrice]);
    setAppliedPriceRange([0, maxAvailablePrice]);
    setLocalSearch('');
    setDebouncedSearch('');
    if (mode === 'search') {
      setSearchParams({});
    }
    setPage(1);
  };

  const pageTitle =
    mode === 'search'
      ? urlQuery
        ? `Search results for "${urlQuery}"`
        : 'Search Products'
      : categoryInfo?.name || 'All Products';

  const pageDescription =
    mode === 'search'
      ? `Found ${totalCount} matching electronics ${totalCount === 1 ? 'product' : 'products'}.`
      : categoryInfo?.description ||
        'Explore genuine computing, cameras, networking, and home appliances.';

  const renderCategoriesTree = () => (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <h2 className="text-[15px] font-bold text-gray-900 mb-3">Categories</h2>
      <ul className="space-y-1 text-[13px]">
        <li>
          <Link
            to="/products"
            onClick={() => setMobileCatsOpen(false)}
            className={`block py-1.5 pl-2.5 border-l-2 transition-colors ${
              !slug || slug === 'all'
                ? 'border-[#AC2629] font-bold text-gray-900 bg-gray-50'
                : 'border-transparent text-gray-600 hover:text-[#1B4289]'
            }`}
          >
            All Products
          </Link>
        </li>
        {mainCategories.map((main) => {
          const isMainActive =
            slug === main.slug ||
            (main.subcategories || []).some(
              (sub) =>
                sub.slug === slug ||
                (sub.items || []).some((leaf) => leaf.slug === slug)
            );
          return (
            <li key={main.id}>
              <Link
                to={`/category/${main.slug}`}
                onClick={() => setMobileCatsOpen(false)}
                className={`block py-1.5 pl-2.5 border-l-2 transition-colors ${
                  slug === main.slug
                    ? 'border-[#AC2629] font-bold text-gray-900 bg-gray-50'
                    : isMainActive
                      ? 'border-transparent font-bold text-gray-900'
                      : 'border-transparent text-gray-600 hover:text-[#1B4289]'
                }`}
              >
                {main.name}
              </Link>

              {isMainActive && (
                <ul className="pl-3 mt-1 space-y-1">
                  {(main.subcategories || []).map((sub) => {
                    const isSubActive =
                      slug === sub.slug ||
                      (sub.items || []).some((leaf) => leaf.slug === slug);
                    return (
                      <li key={sub.slug}>
                        <Link
                          to={`/category/${sub.slug}`}
                          onClick={() => setMobileCatsOpen(false)}
                          className={`block py-1 pl-2.5 border-l-2 text-[12.5px] transition-colors ${
                            slug === sub.slug
                              ? 'border-[#AC2629] font-bold text-gray-900 bg-gray-50'
                              : isSubActive
                                ? 'border-transparent font-semibold text-gray-900'
                                : 'border-transparent text-gray-600 hover:text-[#1B4289]'
                          }`}
                        >
                          {sub.name}
                        </Link>
                        {isSubActive && sub.items?.length > 0 && (
                          <ul className="pl-3 mt-0.5 space-y-0.5">
                            {sub.items.map((leaf) => (
                              <li key={leaf.slug}>
                                <Link
                                  to={`/category/${leaf.slug}`}
                                  onClick={() => setMobileCatsOpen(false)}
                                  className={`block py-1 pl-2.5 border-l-2 text-[12px] ${
                                    slug === leaf.slug
                                      ? 'border-[#AC2629] font-bold text-[#AC2629]'
                                      : 'border-transparent text-gray-500 hover:text-[#1B4289]'
                                  }`}
                                >
                                  {leaf.name}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );

  const renderFiltersPanel = () => (
    <div className="rounded-xl border border-gray-200 bg-white p-4 space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-bold text-gray-900">Product filters</h2>
        <button
          type="button"
          onClick={resetAllFilters}
          className="text-[12px] font-semibold text-[#AC2629] hover:underline cursor-pointer"
        >
          Reset
        </button>
      </div>

      {/* Keyword Filter within page */}
      <div>
        <label className="block text-[12.5px] font-semibold text-gray-800 mb-1.5">
          Filter by keyword
        </label>
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={localSearch}
            onChange={(e) => {
              const val = e.target.value;
              setLocalSearch(val);
              setPage(1);
              if (mode === 'search') {
                setSearchParams(val ? { q: val } : {});
              }
            }}
            placeholder="Search in results..."
            className="w-full h-9 pl-8 pr-7 rounded-lg border border-gray-300 text-[12.5px] focus:border-[#1B4289] outline-none"
          />
          {localSearch && (
            <button
              type="button"
              onClick={() => {
                setLocalSearch('');
                setDebouncedSearch('');
                if (mode === 'search') setSearchParams({});
              }}
              aria-label="Clear filter keyword"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Price Range */}
      <div className="border-t border-gray-100 pt-4">
        <div className="flex items-center justify-between text-[13px] font-semibold text-gray-800 mb-2">
          <span>Price Range</span>
          <span className="text-[11.5px] text-gray-500 font-normal">
            Up to {formatShortPrice(priceRange[1])}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 mb-2.5">
          <input
            type="number"
            min={0}
            max={priceRange[1]}
            value={priceRange[0]}
            onChange={(e) => {
              setPage(1);
              setPriceRange([Number(e.target.value) || 0, priceRange[1]]);
            }}
            aria-label="Minimum price"
            className="h-8 px-2 rounded border border-gray-300 text-[12px] outline-none focus:border-[#1B4289]"
          />
          <input
            type="number"
            min={priceRange[0]}
            max={maxAvailablePrice}
            value={priceRange[1]}
            onChange={(e) => {
              setPage(1);
              setPriceRange([
                priceRange[0],
                Math.max(priceRange[0], Number(e.target.value) || maxAvailablePrice),
              ]);
            }}
            aria-label="Maximum price"
            className="h-8 px-2 rounded border border-gray-300 text-[12px] outline-none focus:border-[#1B4289]"
          />
        </div>
        <input
          type="range"
          min={0}
          max={maxAvailablePrice}
          step={1000}
          value={priceRange[1]}
          onChange={(e) => {
            setPage(1);
            setPriceRange([priceRange[0], Number(e.target.value)]);
          }}
          className="w-full accent-[#1B4289] cursor-pointer"
        />
      </div>

      {/* Brand Filter */}
      <div className="border-t border-gray-100 pt-4">
        <p className="text-[13px] font-semibold text-gray-800 mb-2">Brand</p>
        <input
          type="text"
          value={brandSearch}
          onChange={(e) => setBrandSearch(e.target.value)}
          placeholder="Search brands..."
          className="w-full h-8 px-2.5 mb-2.5 rounded border border-gray-200 text-[12px] outline-none focus:border-[#1B4289]"
        />
        <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
          {availableBrands.map((b) => (
            <label
              key={b.slug || b.name}
              className="flex items-center justify-between text-[12.5px] text-gray-700 cursor-pointer hover:text-[#1B4289]"
            >
              <span className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={selectedBrands.includes(b.name)}
                  onChange={() => toggleBrand(b.name)}
                  className="rounded border-gray-300 text-[#1B4289] focus:ring-[#1B4289]"
                />
                <span>{b.name}</span>
              </span>
              <span className="text-[11px] text-gray-400">({b.count})</span>
            </label>
          ))}
        </div>
      </div>

      {/* Product Subcategory Filter */}
      {availableSubcats.length > 1 && (
        <div className="border-t border-gray-100 pt-4">
          <p className="text-[13px] font-semibold text-gray-800 mb-2">
            Product Category
          </p>
          <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
            {availableSubcats.map((sub) => (
              <label
                key={sub.slug || sub.name}
                className="flex items-center justify-between text-[12.5px] text-gray-700 cursor-pointer hover:text-[#1B4289]"
              >
                <span className="flex items-center gap-2 truncate">
                  <input
                    type="checkbox"
                    checked={selectedSubcats.includes(sub.name)}
                    onChange={() => toggleSubcat(sub.name)}
                    className="rounded border-gray-300 text-[#1B4289]"
                  />
                  <span className="truncate">{sub.name}</span>
                </span>
                <span className="text-[11px] text-gray-400">({sub.count})</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Availability & Discount */}
      <div className="border-t border-gray-100 pt-4 space-y-2">
        <p className="text-[13px] font-semibold text-gray-800 mb-1">
          Availability &amp; Offers
        </p>
        <label className="flex items-center gap-2 text-[12.5px] text-gray-700 cursor-pointer">
          <input
            type="checkbox"
            checked={onlyInStock}
            onChange={(e) => {
              setPage(1);
              setOnlyInStock(e.target.checked);
            }}
            className="rounded border-gray-300 text-[#1B4289]"
          />
          <span>In stock only</span>
        </label>
        <label className="flex items-center gap-2 text-[12.5px] text-gray-700 cursor-pointer">
          <input
            type="checkbox"
            checked={onlyOnSale}
            onChange={(e) => {
              setPage(1);
              setOnlyOnSale(e.target.checked);
            }}
            className="rounded border-gray-300 text-[#AC2629]"
          />
          <span>On sale / discounted</span>
        </label>
      </div>

      {/* Minimum Rating */}
      <div className="border-t border-gray-100 pt-4">
        <p className="text-[13px] font-semibold text-gray-800 mb-2">
          Minimum Rating
        </p>
        <div className="space-y-1.5 text-[12.5px]">
          {[
            { value: 0, label: 'All ratings' },
            { value: 4.5, label: '4.5 ★ & up' },
            { value: 4.8, label: '4.8 ★ & up' },
          ].map((opt) => (
            <label key={opt.value} className="flex items-center gap-2 cursor-pointer text-gray-700">
              <input
                type="radio"
                name="rating-filter"
                checked={minRating === opt.value}
                onChange={() => {
                  setPage(1);
                  setMinRating(opt.value);
                }}
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <main className="dt-container py-6">
      {/* Header & Breadcrumbs */}
      <div className="mb-5">
        <h1 className="text-[26px] sm:text-[32px] font-extrabold text-gray-900 tracking-tight mb-1.5">
          {pageTitle}
        </h1>
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[12.5px] text-gray-500 flex-wrap">
          <Link to="/" className="hover:text-[#1B4289]">
            Home
          </Link>
          {categoryInfo?.parent && (
            <>
              <ChevronRight className="w-3.5 h-3.5" />
              <Link
                to={`/category/${categoryInfo.parent.slug}`}
                className="hover:text-[#1B4289]"
              >
                {categoryInfo.parent.name}
              </Link>
            </>
          )}
          {categoryInfo?.subParent && (
            <>
              <ChevronRight className="w-3.5 h-3.5" />
              <Link
                to={`/category/${categoryInfo.subParent.slug}`}
                className="hover:text-[#1B4289]"
              >
                {categoryInfo.subParent.name}
              </Link>
            </>
          )}
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-gray-800 font-medium">{pageTitle}</span>
        </nav>
        <p className="text-[13.5px] text-gray-500 mt-2 max-w-3xl">
          {pageDescription}
        </p>
      </div>

      {/* Mobile Filters + Categories Pill Buttons */}
      <div className="grid grid-cols-2 gap-3 mb-4 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileFiltersOpen(true)}
          className="h-10 rounded-full border border-gray-300 bg-white text-gray-800 font-semibold text-[13px] flex items-center justify-center gap-2 cursor-pointer"
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filters
        </button>
        <button
          type="button"
          onClick={() => setMobileCatsOpen(true)}
          className="h-10 rounded-full border border-gray-300 bg-white text-gray-800 font-semibold text-[13px] flex items-center justify-center gap-2 cursor-pointer"
        >
          <LayoutGrid className="w-4 h-4" />
          Categories
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block space-y-4">
          {renderCategoriesTree()}
          {renderFiltersPanel()}
        </aside>

        {/* Main Listing Area */}
        <div className="min-w-0">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-gray-200">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 text-[13px]">
                <span className="text-gray-500">Sort by:</span>
                <div className="relative">
                  <select
                    value={sortBy}
                    onChange={(e) => {
                      setPage(1);
                      setSortBy(e.target.value);
                    }}
                    aria-label="Sort products"
                    className="appearance-none h-9 pl-3 pr-8 rounded-lg border border-gray-200 bg-gray-50 text-gray-800 font-medium text-[13px] outline-none focus:border-[#1B4289] cursor-pointer"
                  >
                    <option value="newest">Newest Items First</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="rating">Highest Rated</option>
                    <option value="discount">Biggest Discount</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-gray-500 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div className="hidden sm:flex items-center gap-2 text-[13px]">
                <span className="text-gray-500">Show:</span>
                <select
                  value={perPage}
                  onChange={(e) => {
                    setPerPage(Number(e.target.value));
                    setPage(1);
                  }}
                  aria-label="Items per page"
                  className="h-9 px-2.5 rounded-lg border border-gray-200 bg-gray-50 text-gray-800 font-medium text-[13px] outline-none cursor-pointer"
                >
                  <option value={8}>8</option>
                  <option value={12}>12</option>
                  <option value={24}>24</option>
                  <option value={36}>36</option>
                </select>
              </div>

              <span className="text-[12.5px] text-gray-500">
                Showing {totalCount} {totalCount === 1 ? 'result' : 'results'}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                className={`p-2 rounded-lg border cursor-pointer ${
                  viewMode === 'grid'
                    ? 'border-gray-900 text-gray-900 bg-gray-100'
                    : 'border-transparent text-gray-400 hover:text-gray-700'
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="List view"
                className={`p-2 rounded-lg border cursor-pointer ${
                  viewMode === 'list'
                    ? 'border-gray-900 text-gray-900 bg-gray-100'
                    : 'border-transparent text-gray-400 hover:text-gray-700'
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Active Filter Pills */}
          {(selectedBrands.length > 0 ||
            selectedSubcats.length > 0 ||
            onlyInStock ||
            onlyOnSale ||
            minRating > 0 ||
            localSearch) && (
            <div className="flex flex-wrap items-center gap-2 mb-4">
              {localSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setLocalSearch('');
                    setDebouncedSearch('');
                    if (mode === 'search') setSearchParams({});
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1B4289]/10 text-[#1B4289] text-[12px] font-medium cursor-pointer"
                >
                  Query: &ldquo;{localSearch}&rdquo; <X className="w-3 h-3" />
                </button>
              )}
              {selectedBrands.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => toggleBrand(b)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-100 text-gray-800 text-[12px] font-medium cursor-pointer"
                >
                  Brand: {b} <X className="w-3 h-3" />
                </button>
              ))}
              {onlyOnSale && (
                <button
                  type="button"
                  onClick={() => setOnlyOnSale(false)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#AC2629]/10 text-[#AC2629] text-[12px] font-medium cursor-pointer"
                >
                  On Sale <X className="w-3 h-3" />
                </button>
              )}
              <button
                type="button"
                onClick={resetAllFilters}
                className="text-[12px] font-semibold text-[#AC2629] hover:underline ml-1 cursor-pointer"
              >
                Clear all
              </button>
            </div>
          )}

          {/* Product Grid / List */}
          {isLoading ? (
            <ProductSkeleton count={8} />
          ) : products.length === 0 ? (
            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-10 text-center">
              <h3 className="text-[18px] font-bold text-gray-900 mb-1.5">
                No products found
              </h3>
              <p className="text-[13.5px] text-gray-600 mb-5 max-w-md mx-auto">
                No electronics matched your current filter or search criteria. Try adjusting the price range or clearing filters.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="px-6 py-2.5 rounded-full bg-[#1B4289] hover:bg-[#14336b] text-white text-[13px] font-semibold cursor-pointer"
              >
                Reset Filters &amp; Show All
              </button>
            </div>
          ) : viewMode === 'list' ? (
            <div className="space-y-4">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  view="list"
                  onQuickView={setQuickViewProduct}
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-4">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  view="grid"
                  onQuickView={setQuickViewProduct}
                />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              {Array.from({ length: totalPages }).map((_, i) => {
                const pageNum = i + 1;
                return (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => {
                      setPage(pageNum);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`w-9 h-9 rounded-full text-[13px] font-semibold transition-colors cursor-pointer ${
                      currentPage === pageNum
                        ? 'bg-[#1B4289] text-white'
                        : 'border border-gray-200 text-gray-700 hover:border-[#1B4289]'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
              {currentPage < totalPages && (
                <button
                  type="button"
                  onClick={() => {
                    setPage((p) => p + 1);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-4 h-9 rounded-full border border-gray-200 text-[12.5px] font-semibold text-gray-700 hover:border-[#1B4289] cursor-pointer"
                >
                  NEXT →
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Recommendation Carousel */}
      <div className="mt-10 border-t border-gray-100 pt-4">
        <ProductCarousel
          titlePrimary="Bestsellers"
          titleAccent="you might also like"
          products={bestsellerProducts}
          onQuickView={setQuickViewProduct}
        />
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[110] flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 w-full max-w-[330px] bg-white h-full overflow-y-auto p-4 animate-fade-slide">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-200">
              <span className="font-bold text-[16px]">Filters</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1 text-gray-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderFiltersPanel()}
          </div>
        </div>
      )}

      {/* Mobile Categories Drawer */}
      {mobileCatsOpen && (
        <div className="fixed inset-0 z-[110] flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileCatsOpen(false)}
          />
          <div className="relative z-10 w-full max-w-[330px] bg-white h-full overflow-y-auto p-4 animate-fade-slide">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-200">
              <span className="font-bold text-[16px]">Browse Categories</span>
              <button
                type="button"
                onClick={() => setMobileCatsOpen(false)}
                className="p-1 text-gray-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderCategoriesTree()}
          </div>
        </div>
      )}

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </main>
  );
}
