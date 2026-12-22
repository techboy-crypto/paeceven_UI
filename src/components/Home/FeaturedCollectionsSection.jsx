import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useStoreData } from '../../context/StoreDataContext';

const COLLECTION_CARDS = [
  {
    id: 'monitors-displays',
    title: 'Monitors & Displays',
    description: 'Immersive 4K and FHD viewing for work and creative setups.',
    ctaLabel: 'Shop Monitors',
    to: '/category/monitors',
    image: '/images/prod-monitor.jpg',
  },
  {
    id: 'office-essentials',
    title: 'Office & Printers',
    description: 'EcoTank printers, laser MFPs, projectors and accessories.',
    ctaLabel: 'Shop Essentials',
    to: '/category/office-solutions',
    image: '/images/prod-printer.jpg',
  },
  {
    id: 'laptops-workstations',
    title: 'Laptops & Workstations',
    description: 'High-efficiency Intel Core Ultra and Pro laptops built for speed.',
    ctaLabel: 'Shop Laptops',
    to: '/category/laptops',
    image: '/images/prod-laptop-dell.jpg',
  },
  {
    id: 'networking-solutions',
    title: 'Networking Solutions',
    description: 'Managed PoE switches, Wi-Fi 6 routers and ceiling access points.',
    ctaLabel: 'Shop Networking',
    to: '/category/networking-equipment',
    image: '/images/prod-router.jpg',
  },
];

export default function FeaturedCollectionsSection() {
  const { promoBento } = useStoreData();

  return (
    <section aria-label="Featured Collections" className="dt-container py-6 space-y-6">
      {/* Header + 4 Clean White Collection Cards */}
      <div>
        <div className="flex items-center justify-between gap-4 mb-5">
          <h2 className="text-[24px] sm:text-[26px] font-extrabold text-[#101318] tracking-tight">
            Featured <span className="text-[#EF7217]">Collections</span>
          </h2>
          <Link
            to="/products"
            className="text-[13.5px] font-bold text-[#FF4800] hover:text-[#D93D00] inline-flex items-center gap-1 transition-colors"
          >
            <span>Explore Catalog</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {COLLECTION_CARDS.map((col) => (
            <div
              key={col.id}
              className="group rounded-[17px] border border-[#E2E2E2] bg-white p-4 shadow-[0_0_13px_2px_rgba(0,0,0,0.08)] hover:shadow-[0_6px_18px_rgba(0,0,0,0.12)] transition-all flex items-center gap-4 min-h-[152px]"
            >
              <Link
                to={col.to}
                className="w-24 sm:w-28 h-28 shrink-0 rounded-xl bg-white p-1.5 flex items-center justify-center overflow-hidden"
              >
                <img
                  src={col.image}
                  alt={col.title}
                  loading="lazy"
                  className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                />
              </Link>

              <div className="min-w-0 flex-1 flex flex-col items-start">
                <h3 className="text-[15px] font-bold text-[#101318] leading-snug mb-1">
                  {col.title}
                </h3>
                <p className="text-[12.5px] text-gray-600 leading-snug line-clamp-2 mb-3">
                  {col.description}
                </p>
                <Link
                  to={col.to}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#EF7217] text-[#EF7217] hover:bg-gradient-to-b hover:from-[#EF7217] hover:to-[#9C4200] hover:text-white hover:border-transparent text-[12px] font-semibold transition-all whitespace-nowrap"
                >
                  <span>{col.ctaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Dual Gradient Showcase Banners */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Left Deep Blue Collection Banner */}
        <div
          className="relative rounded-[24px] overflow-hidden p-6 sm:p-8 text-white flex flex-col sm:flex-row items-center justify-between gap-5 min-h-[250px] shadow-sm group"
          style={{
            background:
              'linear-gradient(125deg, #061A36 0%, #0C4A9B 55%, #0095FF 100%)',
          }}
        >
          <div className="z-10 flex flex-col items-start max-w-[300px]">
            <span className="px-4 py-1 rounded-full border border-white/80 text-[12.5px] font-semibold text-white mb-3">
              Office Essentials
            </span>
            <h3 className="text-[24px] sm:text-[28px] font-extrabold leading-[1.15] mb-2">
              {promoBento?.col1Bottom?.title || 'Printers for Home & Business'}
            </h3>
            <p className="text-[13px] sm:text-[14px] text-white/85 leading-relaxed mb-5">
              {promoBento?.col1Bottom?.subtitle ||
                'Reliable, high-quality printing and smart office tech for everyday needs.'}
            </p>
            <Link
              to="/category/office-solutions"
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-b from-[#FF6900] to-[#FF4000] hover:from-[#E83D00] hover:to-[#E83D00] text-white text-[13px] font-semibold shadow-sm transition-all"
            >
              <span>Shop Printers</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="w-44 h-40 sm:w-52 sm:h-44 rounded-2xl bg-white/95 p-3 shadow-xl shrink-0 flex items-center justify-center overflow-hidden">
            <img
              src={promoBento?.col1Bottom?.image || '/images/prod-printer.jpg'}
              alt="Printers and office technology"
              loading="lazy"
              className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        </div>

        {/* Right Bright Orange Power & Pro Banner */}
        <div
          className="relative rounded-[24px] overflow-hidden p-6 sm:p-8 text-white flex flex-col sm:flex-row items-center justify-between gap-5 min-h-[250px] shadow-sm group"
          style={{
            background:
              'linear-gradient(125deg, #D93D00 0%, #FF5500 52%, #FF8C1A 100%)',
          }}
        >
          <div className="z-10 flex flex-col items-start max-w-[300px]">
            <span className="px-4 py-1 rounded-full border border-white/80 text-[12.5px] font-semibold text-white mb-3">
              Power Backup
            </span>
            <h3 className="text-[24px] sm:text-[28px] font-extrabold leading-[1.15] mb-2">
              Reliable UPS for Uninterrupted Work
            </h3>
            <p className="text-[13px] sm:text-[14px] text-white/90 leading-relaxed mb-5">
              Keep your workstations, routers, and business data safe with trusted UPS solutions.
            </p>
            <Link
              to="/category/ups"
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#212121] hover:bg-[#101318] text-white text-[13px] font-semibold shadow-sm transition-all"
            >
              <span>Shop UPS</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="w-44 h-40 sm:w-52 sm:h-44 rounded-2xl bg-white/95 p-3 shadow-xl shrink-0 flex items-center justify-center overflow-hidden">
            <img
              src="/images/prod-ups.jpg"
              alt="Uninterruptible power supply"
              loading="lazy"
              className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
