import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart2, ChevronRight, Plus, ShoppingCart, Star, Trash2 } from 'lucide-react';
import { apiClient, unwrapData } from '../../api/client';
import { mapProductFromApi } from '../../api/mappers';
import { useCompare } from '../../context/CompareContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { formatPrice } from '../../utils/formatters';

const SPEC_ROWS = [
  { label: 'Brand', get: (p) => p.compareSpecs?.brand || p.brand },
  { label: 'Model Number', get: (p) => p.compareSpecs?.model_number || p.model },
  { label: 'SKU', get: (p) => p.compareSpecs?.sku || p.sku },
  {
    label: 'Category',
    get: (p) =>
      p.compareSpecs?.category ||
      (p.subcategoryName ? `${p.categoryName} / ${p.subcategoryName}` : p.categoryName),
  },
  {
    label: 'Processor',
    get: (p) => p.compareSpecs?.processor || p.specs?.Processor || p.specs?.Chip || '—',
  },
  {
    label: 'RAM / Memory',
    get: (p) => p.compareSpecs?.memory || p.specs?.Memory || '—',
  },
  {
    label: 'Storage',
    get: (p) => p.compareSpecs?.storage || p.specs?.Storage || '—',
  },
  {
    label: 'Display Size',
    get: (p) => p.compareSpecs?.display || p.specs?.Display || '—',
  },
  {
    label: 'Graphics / Output',
    get: (p) =>
      p.compareSpecs?.graphics ||
      p.specs?.Graphics ||
      p.specs?.Resolution ||
      p.specs?.Ports ||
      '—',
  },
  { label: 'Stock Status', get: (p) => p.stockStatus || 'In stock' },
];

export default function ComparePage() {
  const { items, refreshComparison, toggleCompare, removeFromCompare, clearCompare } =
    useCompare();
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const [catalogSuggestions, setCatalogSuggestions] = useState([]);

  useEffect(() => {
    if (items.length > 0) {
      refreshComparison(items);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    apiClient
      .get('/products/', { params: { page_size: 8, is_popular: true } })
      .then((res) => {
        if (!cancelled) {
          setCatalogSuggestions((unwrapData(res)?.items || []).map(mapProductFromApi));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const suggestions = catalogSuggestions
    .filter((p) => !items.some((i) => i.id === p.id))
    .slice(0, 4);

  return (
    <main className="dt-container py-6">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[12.5px] text-gray-500 mb-3">
        <Link to="/" className="hover:text-[#1B4289]">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-gray-800 font-medium">Comparison list</span>
      </nav>

      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-extrabold text-gray-900 tracking-tight">
            Product Comparison ({items.length}/4)
          </h1>
          <p className="text-[13.5px] text-gray-500 mt-0.5">
            Compare specifications, pricing, and hardware capabilities side-by-side.
          </p>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCompare}
            className="px-4 py-2 rounded-full border border-gray-300 hover:border-[#AC2629] hover:text-[#AC2629] text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            Clear All
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-gray-50/70 py-14 px-6 text-center max-w-2xl mx-auto mb-10">
          <div className="w-16 h-16 rounded-full bg-blue-50 text-[#1B4289] flex items-center justify-center mx-auto mb-4">
            <BarChart2 className="w-8 h-8" />
          </div>
          <h2 className="text-[20px] font-bold text-gray-900 mb-2">
            No products selected for comparison
          </h2>
          <p className="text-[13.5px] text-gray-500 mb-6">
            Add laptops, monitors, cameras, or appliances using the compare icon or quick-add suggestions below.
          </p>
          <Link
            to="/products"
            className="inline-block px-6 py-2.5 rounded-full bg-[#1B4289] hover:bg-[#14336b] text-white text-[13.5px] font-semibold"
          >
            Browse All Products
          </Link>
        </div>
      ) : (
        <div className="rounded-2xl border border-gray-200 bg-white overflow-x-auto mb-10 shadow-xs">
          <table className="w-full min-w-[700px] border-collapse text-left">
            <thead>
              <tr className="border-b border-gray-200 align-top">
                <th className="w-48 p-4 bg-gray-50 text-[13px] font-bold text-gray-600">
                  Product Overview
                </th>
                {items.map((prod) => (
                  <th
                    key={prod.id}
                    className="p-4 border-l border-gray-200 min-w-[210px] align-top"
                  >
                    <div className="flex flex-col h-full">
                      <div className="flex justify-end mb-2">
                        <button
                          type="button"
                          onClick={() => removeFromCompare(prod.id)}
                          aria-label={`Remove ${prod.name}`}
                          className="text-[11.5px] text-gray-400 hover:text-[#AC2629] inline-flex items-center gap-1 font-medium cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove
                        </button>
                      </div>
                      <Link
                        to={`/product/${prod.slug}`}
                        className="aspect-square max-h-36 w-full flex items-center justify-center mb-3"
                      >
                        <img
                          src={prod.image}
                          alt={prod.name}
                          className="max-h-full max-w-full object-contain"
                        />
                      </Link>
                      <Link
                        to={`/product/${prod.slug}`}
                        className="text-[13.5px] font-bold text-gray-900 hover:text-[#1B4289] line-clamp-2 mb-1.5"
                      >
                        {prod.name}
                      </Link>
                      <div className="flex items-center gap-1 text-[12px] font-normal text-gray-500 mb-2">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span>{(prod.rating || 0).toFixed(1)}</span>
                        <span>({prod.reviewCount || 0})</span>
                      </div>
                      <div className="text-[16px] font-extrabold text-[#FF4800] mb-3">
                        {formatPrice(prod.price)}
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await addToCart(prod, 1, true);
                          if (res?.ok) {
                            showToast({
                              title: 'Added to cart',
                              message: prod.name,
                              actionLabel: 'View cart',
                              actionTo: '/cart',
                            });
                          }
                        }}
                        className="mt-auto w-full py-2 px-3 rounded-full bg-gradient-to-b from-[#FF7900] to-[#FF4000] hover:from-[#E64000] hover:to-[#E64000] border border-[#FF4800] text-white text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                        Add to Cart
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-[13px] divide-y divide-gray-100">
              {SPEC_ROWS.map((row, idx) => (
                <tr key={row.label} className={idx % 2 === 0 ? 'bg-gray-50/50' : 'bg-white'}>
                  <td className="p-3.5 font-semibold text-gray-600 bg-gray-50">
                    {row.label}
                  </td>
                  {items.map((prod) => (
                    <td
                      key={prod.id}
                      className="p-3.5 border-l border-gray-200 text-gray-900"
                    >
                      {row.get(prod)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Quick-Add Suggestions to Compare */}
      {items.length < 4 && suggestions.length > 0 && (
        <section>
          <h2 className="text-[18px] font-bold text-gray-900 mb-3">
            Quickly add products to compare
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {suggestions.map((prod) => (
              <div
                key={prod.id}
                className="rounded-xl border border-gray-200 bg-white p-4 flex items-center gap-3"
              >
                <img
                  src={prod.image}
                  alt=""
                  className="w-14 h-14 object-contain shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[12.5px] font-semibold text-gray-900 line-clamp-2">
                    {prod.name}
                  </p>
                  <p className="text-[12.5px] font-bold text-[#FF4800] mt-0.5">
                    {formatPrice(prod.price)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleCompare(prod)}
                  aria-label={`Add ${prod.name} to compare`}
                  className="w-8 h-8 rounded-full border border-[#1B4289] text-[#1B4289] hover:bg-[#1B4289] hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
