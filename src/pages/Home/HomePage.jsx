import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Truck, CreditCard } from 'lucide-react';
import HeroSlider from '../../components/HeroSlider/HeroSlider';
import CategoryStrip from '../../components/CategoryCard/CategoryStrip';
import ProductCard from '../../components/ProductCard/ProductCard';
import ProductCarousel from '../../components/ProductCarousel/ProductCarousel';
import ProductSkeleton from '../../components/ProductSkeleton';
import PromoBento from '../../components/PromoBento/PromoBento';
import HomeBlogSection from '../../components/Blog/HomeBlogSection';
import QuickViewModal from '../../components/QuickView/QuickViewModal';
import { apiClient, unwrapData } from '../../api/client';
import { mapProductFromApi } from '../../api/mappers';

const INTEREST_TABS = [
  { id: 'popular', label: 'Most Popular' },
  { id: 'bestsellers', label: 'Bestsellers' },
  { id: 'sale', label: 'On Sale' },
];

export default function HomePage() {
  const [activeTab, setActiveTab] = useState('popular');
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const [interestedProducts, setInterestedProducts] = useState([]);
  const [tabLoading, setTabLoading] = useState(true);

  const [dellProducts, setDellProducts] = useState([]);
  const [gamingProducts, setGamingProducts] = useState([]);
  const [cameraProducts, setCameraProducts] = useState([]);
  const [networkingProducts, setNetworkingProducts] = useState([]);
  const [officeAndAppliances, setOfficeAndAppliances] = useState([]);

  useEffect(() => {
    let cancelled = false;
    async function loadTabProducts() {
      setTabLoading(true);
      const params = { page_size: 10 };
      if (activeTab === 'bestsellers') params.is_bestseller = true;
      else if (activeTab === 'sale') params.on_sale = true;
      else params.is_popular = true;

      try {
        const res = await apiClient.get('/products/', { params });
        if (!cancelled) {
          const items = (unwrapData(res)?.items || []).map(mapProductFromApi);
          setInterestedProducts(items);
        }
      } catch {
        if (!cancelled) setInterestedProducts([]);
      } finally {
        if (!cancelled) setTabLoading(false);
      }
    }
    loadTabProducts();
    return () => {
      cancelled = true;
    };
  }, [activeTab]);

  useEffect(() => {
    let cancelled = false;
    async function loadHomeCarousels() {
      try {
        const [dellRes, deskRes, gamingRes, cameraRes, netRes, miscRes] = await Promise.all([
          apiClient.get('/products/', { params: { brand: 'Dell', page_size: 12 } }),
          apiClient.get('/products/', { params: { category: 'desktops', page_size: 12 } }),
          apiClient.get('/products/', { params: { category: 'gaming', page_size: 12 } }),
          apiClient.get('/products/', {
            params: { category: 'cameras-photography', page_size: 12 },
          }),
          apiClient.get('/products/', {
            params: { category: 'networking-equipment', page_size: 12 },
          }),
          apiClient.get('/products/', {
            params: {
              category: 'office-solutions,household-appliances,phones-tablets,tv-video-audio',
              page_size: 16,
            },
          }),
        ]);
        if (cancelled) return;

        const dellList = (unwrapData(dellRes)?.items || []).map(mapProductFromApi);
        const deskList = (unwrapData(deskRes)?.items || []).map(mapProductFromApi);
        const seen = new Set(dellList.map((p) => p.id));
        const mergedDell = [...dellList, ...deskList.filter((p) => !seen.has(p.id))];

        setDellProducts(mergedDell);
        setGamingProducts((unwrapData(gamingRes)?.items || []).map(mapProductFromApi));
        setCameraProducts((unwrapData(cameraRes)?.items || []).map(mapProductFromApi));
        setNetworkingProducts((unwrapData(netRes)?.items || []).map(mapProductFromApi));
        setOfficeAndAppliances((unwrapData(miscRes)?.items || []).map(mapProductFromApi));
      } catch {
        // leave carousels empty if backend unavailable
      }
    }
    loadHomeCarousels();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main>
      {/* 1. Promotional Hero Slider */}
      <HeroSlider />

      {/* 2. Horizontal Category Shortcut Strip */}
      <CategoryStrip />

      {/* 3. Section A: Possibly You May Be Interested */}
      <section aria-label="Recommended products" className="dt-container py-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <h2 className="text-[22px] sm:text-[26px] font-bold tracking-tight text-gray-900">
            Possibly you may be <span className="text-[#AC2629]">interested</span>
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            {INTEREST_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-1.5 rounded-full text-[13px] font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'border border-gray-900 text-gray-900 bg-white font-semibold shadow-2xs'
                      : 'border border-gray-200 text-gray-600 bg-gray-50 hover:border-gray-300 hover:text-gray-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {tabLoading ? (
          <ProductSkeleton count={5} />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-4">
            {interestedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        )}

        <div className="mt-6 flex justify-center">
          <Link
            to={activeTab === 'sale' ? '/products?sale=true' : '/products'}
            className="px-6 py-2 rounded-full border border-[#AC2629] text-[#AC2629] hover:bg-[#AC2629] hover:text-white text-[13px] font-semibold transition-colors"
          >
            Show more
          </Link>
        </div>
      </section>

      {/* 4. Section B: Discover Some of Our Promotions */}
      <PromoBento />

      {/* 5. Section C: Dell Laptops and Desktops */}
      <ProductCarousel
        titlePrimary="Dell"
        titleAccent="laptops and desktops"
        products={dellProducts}
        viewAllLink="/category/dell-laptops"
        onQuickView={setQuickViewProduct}
      />

      {/* 6. Section D: Additional Category Sections */}
      <ProductCarousel
        titlePrimary="Gaming consoles &"
        titleAccent="accessories"
        products={gamingProducts}
        viewAllLink="/category/gaming"
        onQuickView={setQuickViewProduct}
      />

      <ProductCarousel
        titlePrimary="Cameras, drones &"
        titleAccent="CCTV security"
        products={cameraProducts}
        viewAllLink="/category/cameras-photography"
        onQuickView={setQuickViewProduct}
      />

      <ProductCarousel
        titlePrimary="Enterprise"
        titleAccent="networking equipment"
        products={networkingProducts}
        viewAllLink="/category/networking-equipment"
        onQuickView={setQuickViewProduct}
      />

      <ProductCarousel
        titlePrimary="Smartphones, TVs, office &"
        titleAccent="home appliances"
        products={officeAndAppliances}
        viewAllLink="/products"
        onQuickView={setQuickViewProduct}
      />

      {/* 7. From the Blog */}
      <HomeBlogSection />

      {/* 8. Store Guarantees Strip */}
      <section className="dt-container pt-4 pb-2">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-5 flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-[#1B4289]/10 text-[#1B4289] flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-[14.5px] font-bold text-gray-900">
                Fast Courier Delivery
              </h3>
              <p className="text-[12.5px] text-gray-600 mt-0.5 leading-relaxed">
                Same-day Nairobi dispatch and reliable nationwide courier tracking or free store pickup.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-5 flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-[#AC2629]/10 text-[#AC2629] flex items-center justify-center shrink-0">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-[14.5px] font-bold text-gray-900">
                Flexible Payment Options
              </h3>
              <p className="text-[12.5px] text-gray-600 mt-0.5 leading-relaxed">
                Seamless checkout supporting M-Pesa Express, Visa, Mastercard, and Pay on Delivery.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-5 flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-emerald-500/15 text-emerald-700 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-[14.5px] font-bold text-gray-900">
                Manufacturer Warranty
              </h3>
              <p className="text-[12.5px] text-gray-600 mt-0.5 leading-relaxed">
                100% genuine electronics sealed from authorized distributors with 7-day easy returns.
              </p>
            </div>
          </div>
        </div>
      </section>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </main>
  );
}
