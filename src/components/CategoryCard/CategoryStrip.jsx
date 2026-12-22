import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useStoreData } from '../../context/StoreDataContext';

export default function CategoryStrip() {
  const { shortcuts } = useStoreData();
  const displayCategories = (shortcuts || []).slice(0, 8);

  return (
    <section
      aria-label="Shop by Category"
      className="relative z-20 -mt-9 rounded-t-[34px] sm:rounded-t-[48px] bg-white pt-9 sm:pt-11 pb-6"
    >
      <div className="dt-container">
        <div className="flex flex-col lg:flex-row lg:items-center gap-6">
          {/* Left Accent Heading Block */}
          <div className="flex lg:flex-col items-center lg:items-start justify-between gap-3 lg:w-[200px] shrink-0">
            <div>
              <div className="w-[55px] h-[4px] bg-[#EF7217] rounded-full mb-2.5" />
              <h2 className="text-[24px] sm:text-[28px] font-extrabold text-[#333333] leading-[1.12] tracking-tight">
                Shop by
                <span className="lg:block"> Category</span>
              </h2>
            </div>

            <Link
              to="/products"
              aria-label="Browse all product categories"
              className="w-8 h-8 rounded-full border-2 border-[#EF7217] text-[#EF7217] hover:bg-[#EF7217] hover:text-white flex items-center justify-center transition-colors shrink-0"
            >
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Horizontal Category Cards Grid */}
          <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-3">
            {displayCategories.map((cat) => (
              <Link
                key={cat.id}
                to={`/category/${cat.slug}`}
                className="group rounded-[17px] border border-[#E2E2E2] bg-white p-3 shadow-[0_0_13px_2px_rgba(0,0,0,0.08)] hover:shadow-[0_6px_18px_rgba(0,0,0,0.12)] hover:border-[#FF4800]/50 transition-all flex flex-col items-center justify-between"
              >
                <div className="w-full aspect-[4/3] rounded-xl bg-white overflow-hidden flex items-center justify-center p-1.5">
                  <img
                    src={cat.image}
                    alt={cat.label}
                    loading="lazy"
                    className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <span className="mt-2.5 text-[12.5px] font-semibold text-[#101318] group-hover:text-[#FF4800] text-center leading-tight line-clamp-2 transition-colors">
                  {cat.label}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
