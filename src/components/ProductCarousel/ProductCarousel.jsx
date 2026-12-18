import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ProductCard from '../ProductCard/ProductCard';

export default function ProductCarousel({
  titlePrimary,
  titleAccent,
  products,
  viewAllLink,
  viewAllLabel = 'Show more',
  onQuickView,
}) {
  const trackRef = useRef(null);

  const slide = (dir) => {
    if (!trackRef.current) return;
    trackRef.current.scrollBy({ left: dir * 560, behavior: 'smooth' });
  };

  if (!products || products.length === 0) return null;

  return (
    <section className="dt-container py-6">
      <div className="flex items-center justify-between gap-4 mb-5">
        <h2 className="text-[22px] sm:text-[26px] font-bold tracking-tight text-gray-900">
          {titlePrimary}{' '}
          {titleAccent && <span className="text-[#AC2629]">{titleAccent}</span>}
        </h2>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => slide(-1)}
            aria-label={`Scroll ${titlePrimary} left`}
            className="w-8 h-8 rounded-full border border-gray-200 bg-white hover:border-[#1B4289] text-gray-600 hover:text-[#1B4289] flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => slide(1)}
            aria-label={`Scroll ${titlePrimary} right`}
            className="w-8 h-8 rounded-full border border-gray-200 bg-white hover:border-[#1B4289] text-gray-600 hover:text-[#1B4289] flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        className="dt-carousel-scroll flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth"
      >
        {products.map((product) => (
          <div
            key={product.id}
            className="snap-start shrink-0 w-[195px] sm:w-[232px] lg:w-[258px]"
          >
            <ProductCard product={product} onQuickView={onQuickView} />
          </div>
        ))}
      </div>

      {viewAllLink && (
        <div className="mt-5 flex justify-center">
          <Link
            to={viewAllLink}
            className="px-6 py-2 rounded-full border border-[#AC2629] text-[#AC2629] hover:bg-[#AC2629] hover:text-white text-[13px] font-semibold transition-colors"
          >
            {viewAllLabel}
          </Link>
        </div>
      )}
    </section>
  );
}
