import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, LayoutGrid } from 'lucide-react';
import { useStoreData } from '../../context/StoreDataContext';
import PacevenLogo from '../Brand/PacevenLogo';

export default function MegaMenu({ activeCategoryId, onSelectCategory, onClose }) {
  const { categories: mainCategories } = useStoreData();
  const [hoveredId, setHoveredId] = useState(
    activeCategoryId || mainCategories[0]?.id
  );

  const currentId = activeCategoryId || hoveredId;
  const activeCategory =
    mainCategories.find((c) => c.id === currentId) || mainCategories[0];

  if (!activeCategory) return null;

  const handleCategoryHover = (id) => {
    setHoveredId(id);
    if (onSelectCategory) onSelectCategory(id);
  };

  return (
    <div
      onMouseLeave={onClose}
      className="bg-white text-gray-900 rounded-b-2xl shadow-2xl border border-gray-200 overflow-hidden animate-fade-slide"
    >
      <div className="grid grid-cols-[260px_1fr_280px] min-h-[420px]">
        {/* Left Category Rail */}
        <div className="border-r border-gray-100 bg-white py-2.5 flex flex-col">
          <div className="flex-1">
            {mainCategories.map((cat) => {
              const isActive = cat.id === activeCategory.id;
              return (
                <Link
                  key={cat.id}
                  to={`/category/${cat.slug}`}
                  onMouseEnter={() => handleCategoryHover(cat.id)}
                  onClick={onClose}
                  className={`flex items-center justify-between px-4 py-2.5 text-[13.5px] transition-colors ${
                    isActive
                      ? 'bg-gray-100/90 text-[#1B4289] font-semibold'
                      : 'text-gray-700 hover:bg-gray-50 font-medium'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <LayoutGrid
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-[#1B4289]' : 'text-gray-400'
                      }`}
                    />
                    <span className="truncate">{cat.name}</span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                </Link>
              );
            })}
          </div>

          <div className="border-t border-gray-100 mt-1 pt-2 px-4 pb-1">
            <Link
              to="/products"
              onClick={onClose}
              className="flex items-center justify-between py-1.5 text-[13px] font-semibold text-gray-700 hover:text-[#AC2629]"
            >
              <span>Browse all categories</span>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </Link>
          </div>
        </div>

        {/* Middle 4-column Subcategory Grid */}
        <div className="p-6 bg-white">
          <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-gray-100">
            <h3 className="text-[16px] font-bold text-gray-900">
              {activeCategory.name}
            </h3>
            <Link
              to={`/category/${activeCategory.slug}`}
              onClick={onClose}
              className="text-[12.5px] font-semibold text-[#AC2629] hover:underline"
            >
              View all {activeCategory.name} →
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-5">
            {activeCategory.subcategories.map((sub) => (
              <div key={sub.slug} className="min-w-0">
                <Link
                  to={`/category/${sub.slug}`}
                  onClick={onClose}
                  className="block text-[13px] font-bold text-gray-900 hover:text-[#1B4289] transition-colors mb-1.5"
                >
                  {sub.name}
                </Link>
                {sub.items && sub.items.length > 0 && (
                  <ul className="space-y-1">
                    {sub.items.map((item) => (
                      <li key={item.slug}>
                        <Link
                          to={`/category/${item.slug}`}
                          onClick={onClose}
                          className="text-[12.5px] text-gray-500 hover:text-[#AC2629] transition-colors block truncate"
                        >
                          {item.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right Promo Card matching Paceven MegaMenu */}
        <div className="p-5 bg-gray-50/70 border-l border-gray-100 flex items-center justify-center">
          <div className="w-full h-full rounded-xl bg-gray-100/90 border border-gray-200/70 p-6 flex flex-col items-center justify-center text-center">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#1B4289] mb-2">
              Featured Store
            </span>
            <h4 className="mb-3">
              <PacevenLogo variant="dark" size="sm" />
            </h4>
            <p className="text-[12.5px] text-gray-500 leading-relaxed mb-5 max-w-[190px]">
              Genuine computing, networking, photography &amp; smart appliances curated for demanding setups.
            </p>
            <Link
              to={`/category/${activeCategory.slug}`}
              onClick={onClose}
              className="px-6 py-2.5 rounded-full bg-[#AC2629] hover:bg-[#8f1d20] text-white text-[13px] font-semibold transition-colors shadow-xs"
            >
              Shop now
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
