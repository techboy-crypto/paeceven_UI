import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useStoreData } from '../../context/StoreDataContext';

export default function CategoryStrip() {
  const { shortcuts } = useStoreData();
  const scrollRef = useRef(null);

  const scrollBy = (offset) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: offset, behavior: 'smooth' });
  };

  return (
    <section aria-label="Category shortcuts" className="dt-container pt-6 pb-4">
      <div className="flex items-center justify-end gap-2 mb-3">
        <button
          type="button"
          onClick={() => scrollBy(-340)}
          aria-label="Scroll categories left"
          className="w-8 h-8 rounded-full border border-gray-200 bg-white hover:border-[#1B4289] text-gray-600 hover:text-[#1B4289] flex items-center justify-center transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => scrollBy(340)}
          aria-label="Scroll categories right"
          className="w-8 h-8 rounded-full border border-gray-200 bg-white hover:border-[#1B4289] text-gray-600 hover:text-[#1B4289] flex items-center justify-center transition-colors cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-3.5 overflow-x-auto pb-2 snap-x snap-mandatory scroll-smooth no-scrollbar"
      >
        {shortcuts.map((cat) => (
          <Link
            key={cat.id}
            to={`/category/${cat.slug}`}
            className="group snap-start shrink-0 w-[158px] sm:w-[168px] lg:flex-1 lg:min-w-[148px] rounded-xl border border-gray-200 bg-white p-2.5 hover:shadow-md hover:border-gray-300 transition-all flex flex-col items-center"
          >
            <div
              className="w-full aspect-[4/3] rounded-lg overflow-hidden flex items-center justify-center p-2"
              style={{ background: cat.gradient }}
            >
              <img
                src={cat.image}
                alt={cat.label}
                loading="lazy"
                className="w-full h-full object-contain rounded transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <span className="mt-2.5 mb-0.5 text-[13px] font-medium text-gray-800 group-hover:text-[#1B4289] text-center truncate w-full">
              {cat.label}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
