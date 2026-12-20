import { Link } from 'react-router-dom';
import { BarChart2, Trash2, X, ArrowRight } from 'lucide-react';
import { useCompare } from '../../context/CompareContext';
import { formatPrice } from '../../utils/formatters';

export default function CompareDrawer() {
  const { items, compareCount, isDrawerOpen, closeDrawer, removeFromCompare, clearCompare } =
    useCompare();

  if (!isDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
        onClick={closeDrawer}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Compare Drawer"
        className="relative z-10 w-full max-w-[380px] bg-white h-full shadow-2xl flex flex-col animate-fade-slide"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <div className="flex items-baseline gap-2">
            <h2 className="text-[17px] font-bold text-gray-900">Compare Products</h2>
            <span className="text-[13px] text-gray-500">({compareCount}/4)</span>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close compare drawer"
            className="p-1.5 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
              <div className="w-16 h-16 rounded-full bg-blue-50 text-[#1B4289] flex items-center justify-center mb-4">
                <BarChart2 className="w-7 h-7" />
              </div>
              <h3 className="text-[16px] font-semibold text-gray-900 mb-1">
                No products to compare
              </h3>
              <p className="text-[13px] text-gray-500 mb-5 max-w-[240px]">
                Select up to 4 electronics items to compare specs, prices, and features side-by-side.
              </p>
              <Link
                to="/products"
                onClick={closeDrawer}
                className="px-5 py-2.5 rounded-full bg-[#1B4289] text-white text-[13px] font-semibold hover:bg-[#14336b]"
              >
                Browse Catalog
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {items.map((item) => (
                <li key={item.id} className="py-3.5 first:pt-0 flex items-center gap-3">
                  <Link
                    to={`/product/${item.slug}`}
                    onClick={closeDrawer}
                    className="w-14 h-14 rounded-lg border border-gray-200 p-1 shrink-0 flex items-center justify-center bg-white"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-contain"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-semibold uppercase text-[#1B4289]">
                      {item.brand}
                    </p>
                    <Link
                      to={`/product/${item.slug}`}
                      onClick={closeDrawer}
                      className="text-[13px] font-semibold text-gray-900 hover:text-[#1B4289] line-clamp-2"
                    >
                      {item.name}
                    </Link>
                    <p className="text-[13px] font-bold text-[#FF4800] mt-0.5">
                      {formatPrice(item.price)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromCompare(item.id)}
                    aria-label={`Remove ${item.name} from compare`}
                    className="p-1.5 text-gray-400 hover:text-[#AC2629] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="border-t border-gray-200 px-5 py-4 space-y-2">
          <Link
            to="/compare"
            onClick={closeDrawer}
            className="w-full py-2.5 px-4 rounded-lg bg-[#1B4289] hover:bg-[#14336b] text-white font-semibold text-[13.5px] flex items-center justify-center gap-1.5 transition-colors"
          >
            Compare Side-by-Side
            <ArrowRight className="w-4 h-4" />
          </Link>
          {items.length > 0 && (
            <button
              type="button"
              onClick={clearCompare}
              className="w-full py-2 text-[12.5px] font-medium text-gray-500 hover:text-[#AC2629] cursor-pointer"
            >
              Clear comparison list
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}
