import { Link } from 'react-router-dom';
import { useStoreData } from '../../context/StoreDataContext';

function SplitPromoCard({ item }) {
  const isDark = item.theme === 'dark-black';
  const isCream = item.theme === 'warm-cream';
  const isIce = item.theme === 'ice-light';
  const isNavy = item.theme === 'navy-dark';

  const bgClass = isDark
    ? 'bg-black text-white'
    : isCream
      ? 'bg-[#FDF5ED] text-gray-900'
      : isIce
        ? 'bg-[#F0F5FA] text-gray-900'
        : isNavy
          ? 'bg-[#121D2D] text-white'
          : 'bg-gray-100 text-gray-900';

  const btnClass =
    isDark || isNavy
      ? 'border-white/75 text-white hover:bg-white hover:text-gray-900'
      : 'border-gray-900/75 text-gray-900 hover:bg-gray-900 hover:text-white';

  return (
    <div
      className={`rounded-xl overflow-hidden ${bgClass} p-6 flex items-center justify-between gap-4 min-h-[215px] shadow-xs group`}
    >
      <div className="flex flex-col items-start justify-center min-w-0 z-10">
        <span
          className={`text-[12px] font-medium mb-1 ${
            isDark || isNavy ? 'text-white/70' : 'text-gray-500'
          }`}
        >
          {item.brand}
        </span>
        <h3 className="text-[24px] sm:text-[26px] font-extrabold tracking-tight leading-tight mb-1.5">
          {item.title}
        </h3>
        {item.subtitle && (
          <p
            className={`text-[12.5px] leading-snug mb-5 max-w-[180px] ${
              isDark || isNavy ? 'text-white/75' : 'text-gray-600'
            }`}
          >
            {item.subtitle}
          </p>
        )}
        <Link
          to={item.ctaLink}
          className={`px-5 py-1.5 rounded-full border text-[12.5px] font-semibold transition-colors ${btnClass}`}
        >
          {item.ctaLabel}
        </Link>
      </div>

      {item.image && (
        <div className="w-36 h-36 sm:w-44 sm:h-40 shrink-0 rounded-lg overflow-hidden flex items-center justify-center">
          <img
            src={item.image}
            alt={item.title}
            loading="lazy"
            className="w-full h-full object-cover rounded-lg transition-transform duration-300 group-hover:scale-105"
          />
        </div>
      )}
    </div>
  );
}

export default function PromoBento() {
  const { promoBento } = useStoreData();
  const { col1Top, col1Bottom, col2Center, col3Top, col3Bottom } = promoBento;

  return (
    <section aria-label="Discover promotions" className="dt-container py-6">
      <h2 className="text-[22px] sm:text-[26px] font-bold tracking-tight text-gray-900 mb-5">
        Discover some of <span className="text-[#AC2629]">our promotions</span>
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Column 1: Stacked Split Cards */}
        <div className="flex flex-col gap-4">
          <SplitPromoCard item={col1Top} />
          <SplitPromoCard item={col1Bottom} />
        </div>

        {/* Column 2: Full-Height Drone Feature Card */}
        <div className="relative rounded-xl overflow-hidden min-h-[360px] lg:min-h-[446px] bg-[#162235] text-white group shadow-xs flex flex-col justify-end">
          <img
            src={col2Center.image}
            alt={col2Center.brand}
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b1528]/95 via-[#0b1528]/35 to-transparent" />
          <div className="relative z-10 p-6 sm:p-7">
            <span className="text-[12.5px] font-medium text-white/80 block mb-1">
              {col2Center.brand}
            </span>
            <h3 className="text-[28px] sm:text-[32px] font-extrabold tracking-tight leading-tight mb-4">
              {col2Center.title}
            </h3>
            <Link
              to={col2Center.ctaLink}
              className="inline-block px-5 py-1.5 rounded-full border border-white/80 text-white hover:bg-white hover:text-[#0b1528] text-[12.5px] font-semibold transition-colors"
            >
              {col2Center.ctaLabel}
            </Link>
          </div>
        </div>

        {/* Column 3: Stacked Split Cards */}
        <div className="flex flex-col gap-4">
          <SplitPromoCard item={col3Top} />
          <SplitPromoCard item={col3Bottom} />
        </div>
      </div>
    </section>
  );
}
