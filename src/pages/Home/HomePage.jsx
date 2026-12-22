import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import HeroSlider from '../../components/HeroSlider/HeroSlider';
import CategoryStrip from '../../components/CategoryCard/CategoryStrip';
import ProductCard from '../../components/ProductCard/ProductCard';
import ProductSkeleton from '../../components/ProductSkeleton';
import TopBrandsSection from '../../components/Home/TopBrandsSection';
import FeaturedCollectionsSection from '../../components/Home/FeaturedCollectionsSection';
import TestimonialsSection from '../../components/Home/TestimonialsSection';
import QuickViewModal from '../../components/QuickView/QuickViewModal';
import { apiClient, unwrapData } from '../../api/client';
import { mapProductFromApi } from '../../api/mappers';

const TRENDING_FILTERS = [
  { id: 'all', label: 'All', params: { is_popular: true, page_size: 5 } },
  { id: 'laptops', label: 'Laptops', params: { category: 'laptops', page_size: 5 } },
  { id: 'monitors', label: 'Monitors', params: { category: 'monitors', page_size: 5 } },
  { id: 'printers', label: 'Printers & Office', params: { category: 'office-solutions', page_size: 5 } },
  { id: 'networking', label: 'Networking', params: { category: 'networking-equipment', page_size: 5 } },
  { id: 'gaming', label: 'Gaming', params: { category: 'gaming', page_size: 5 } },
  { id: 'cameras', label: 'Cameras', params: { category: 'cameras-photography', page_size: 5 } },
  {
    id: 'home-mobile',
    label: 'Office & Home',
    params: { category: 'household-appliances,phones-tablets', page_size: 5 },
  },
];

export default function HomePage() {
  const [activeFilter, setActiveFilter] = useState('all');
  const [trendingProducts, setTrendingProducts] = useState([]);
  const [trendingLoading, setTrendingLoading] = useState(true);

  const [latestProducts, setLatestProducts] = useState([]);
  const [latestLoading, setLatestLoading] = useState(true);

  const [quickViewProduct, setQuickViewProduct] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function loadTrendingProducts() {
      setTrendingLoading(true);
      const selected =
        TRENDING_FILTERS.find((f) => f.id === activeFilter) || TRENDING_FILTERS[0];
      try {
        const res = await apiClient.get('/products/', { params: selected.params });
        if (!cancelled) {
          const items = (unwrapData(res)?.items || []).map(mapProductFromApi);
          setTrendingProducts(items.slice(0, 5));
        }
      } catch {
        if (!cancelled) setTrendingProducts([]);
      } finally {
        if (!cancelled) setTrendingLoading(false);
      }
    }
    loadTrendingProducts();
    return () => {
      cancelled = true;
    };
  }, [activeFilter]);

  useEffect(() => {
    let cancelled = false;
    async function loadLatestProducts() {
      setLatestLoading(true);
      try {
        const res = await apiClient.get('/products/', {
          params: { is_new: true, page_size: 5 },
        });
        let items = (unwrapData(res)?.items || []).map(mapProductFromApi);
        if (items.length === 0) {
          const fallbackRes = await apiClient.get('/products/', {
            params: { page_size: 5 },
          });
          items = (unwrapData(fallbackRes)?.items || []).map(mapProductFromApi);
        }
        if (!cancelled) {
          setLatestProducts(items.slice(0, 5));
        }
      } catch {
        if (!cancelled) setLatestProducts([]);
      } finally {
        if (!cancelled) setLatestLoading(false);
      }
    }
    loadLatestProducts();
    return () => {
      cancelled = true;
    };
  }, []);

  const currentFilterObj =
    TRENDING_FILTERS.find((f) => f.id === activeFilter) || TRENDING_FILTERS[0];
  const viewAllTrendingUrl =
    currentFilterObj.params.category && !currentFilterObj.params.category.includes(',')
      ? `/category/${currentFilterObj.params.category}`
      : '/products';

  return (
    <main className="pv-homepage bg-white">
      {/* 1. Hero Showcase (paired with Top Bar & Header) */}
      <HeroSlider />

      {/* 2. Shop by Category */}
      <CategoryStrip />

      {/* 3. Trending Now (With Filters) */}
      <section aria-label="Trending Now" className="dt-container py-7">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-7">
            <h2 className="text-[24px] sm:text-[28px] font-extrabold tracking-tight text-[#101318] shrink-0">
              Trending <span className="text-[#FF4800]">Now</span>
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              {TRENDING_FILTERS.map((filter) => {
                const isActive = activeFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveFilter(filter.id)}
                    className={`px-4 py-1.5 rounded-full text-[13px] font-bold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-gradient-to-b from-[#FF6500] to-[#FF4000] text-white border border-transparent shadow-sm'
                        : 'bg-[#F7F7F7] border border-[#E9E9E9] text-[#101318] hover:border-[#FF4800]/50 hover:text-[#FF4800] shadow-[0_2px_4px_rgba(0,0,0,0.06)]'
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>
          </div>

          <Link
            to={viewAllTrendingUrl}
            className="text-[14px] font-bold text-[#FF4800] hover:text-[#D93D00] inline-flex items-center gap-1 shrink-0 transition-colors self-start xl:self-auto"
          >
            <span>View All Products</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {trendingLoading ? (
          <ProductSkeleton count={5} />
        ) : trendingProducts.length === 0 ? (
          <div className="rounded-[18px] border border-[#EEEEEE] bg-[#F8F8F9] py-10 px-6 text-center text-[14px] text-gray-500">
            No products matched this category right now.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
            {trendingProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                variant="showcase"
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        )}
      </section>

      {/* 4. Top Brands You Can Trust */}
      <TopBrandsSection />

      {/* 5. Featured Collections */}
      <FeaturedCollectionsSection />

      {/* 6. Latest from Paceven */}
      <section aria-label="Latest from Paceven" className="dt-container py-7">
        <div className="flex items-center justify-between gap-4 mb-6">
          <h2 className="text-[24px] sm:text-[26px] font-extrabold tracking-tight text-[#101318]">
            Latest from <span className="text-[#FF4800]">Paceven</span>
          </h2>
          <Link
            to="/products"
            className="text-[14px] font-bold text-[#FF4800] hover:text-[#D93D00] inline-flex items-center gap-1 shrink-0 transition-colors"
          >
            <span>View All Products</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {latestLoading ? (
          <ProductSkeleton count={5} />
        ) : latestProducts.length === 0 ? (
          <div className="rounded-[18px] border border-[#EEEEEE] bg-[#F8F8F9] py-10 px-6 text-center text-[14px] text-gray-500">
            New arrivals will appear here shortly.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
            {latestProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                variant="showcase"
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        )}
      </section>

      {/* 7. What Our Customers Say */}
      <TestimonialsSection />

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </main>
  );
}
