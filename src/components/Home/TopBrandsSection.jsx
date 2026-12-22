import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const BRAND_SHOWCASE = [
  {
    name: 'HP',
    query: 'HP',
    renderLogo: () => (
      <div className="w-9 h-9 rounded-full bg-[#0096D6] text-white font-extrabold italic text-[17px] flex items-center justify-center tracking-tighter">
        hp
      </div>
    ),
  },
  {
    name: 'Dell',
    query: 'Dell',
    renderLogo: () => (
      <span className="text-[21px] font-black tracking-tight text-[#007DB8]">
        DELL
      </span>
    ),
  },
  {
    name: 'Lenovo',
    query: 'Lenovo',
    renderLogo: () => (
      <span className="text-[20px] font-extrabold tracking-tight text-[#E2231A]">
        Lenovo
      </span>
    ),
  },
  {
    name: 'ASUS',
    query: 'ASUS',
    renderLogo: () => (
      <span className="text-[19px] font-black tracking-[0.14em] text-[#111827] uppercase">
        ASUS
      </span>
    ),
  },
  {
    name: 'Epson',
    query: 'Epson',
    renderLogo: () => (
      <span className="text-[19px] font-extrabold tracking-[0.06em] text-[#003399] uppercase">
        EPSON
      </span>
    ),
  },
  {
    name: 'Samsung',
    query: 'Samsung',
    renderLogo: () => (
      <span className="text-[18px] font-black tracking-[0.08em] text-[#1428A0] uppercase">
        SAMSUNG
      </span>
    ),
  },
  {
    name: 'Canon',
    query: 'Canon',
    renderLogo: () => (
      <span className="text-[21px] font-black tracking-tight text-[#BC0024]">
        Canon
      </span>
    ),
  },
];

export default function TopBrandsSection() {
  return (
    <section aria-label="Top Brands You Can Trust" className="dt-container py-5">
      <div className="rounded-[17px] border border-[#E2E2E2] bg-white px-5 sm:px-7 py-5 shadow-[0_0_13px_2px_rgba(0,0,0,0.08)] flex flex-col lg:flex-row lg:items-center gap-5 lg:gap-6">
        <div className="flex items-center justify-between lg:justify-start gap-4 shrink-0">
          <h2 className="text-[20px] sm:text-[22px] font-extrabold text-[#101318] leading-tight lg:max-w-[165px]">
            Top Brands You Can Trust
          </h2>
          <Link
            to="/info/brands"
            aria-label="View all supported brands"
            className="w-8 h-8 rounded-full border-2 border-[#EF7217] text-[#EF7217] hover:bg-[#EF7217] hover:text-white flex items-center justify-center transition-colors shrink-0"
          >
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 items-center divide-y sm:divide-y-0 lg:divide-x divide-[#CECECE]">
          {BRAND_SHOWCASE.map((brand) => (
            <Link
              key={brand.name}
              to={`/search?q=${encodeURIComponent(brand.query)}`}
              title={`Shop ${brand.name} products`}
              className="h-14 px-3 flex items-center justify-center opacity-90 hover:opacity-100 hover:scale-105 transition-all"
            >
              {brand.renderLogo()}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
