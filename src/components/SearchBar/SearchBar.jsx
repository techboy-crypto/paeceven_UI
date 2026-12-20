import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { apiClient, unwrapData } from '../../api/client';
import { mapProductFromApi } from '../../api/mappers';
import { formatPrice } from '../../utils/formatters';

export default function SearchBar({ mobile = false, onNavigate }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState({ categories: [], products: [], total: 0 });
  const wrapperRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setResults({ categories: [], products: [], total: 0 });
      return undefined;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const res = await apiClient.get('/search/autocomplete/', { params: { q } });
        if (cancelled) return;
        const data = unwrapData(res) || {};
        setResults({
          categories: (data.categories || []).map((c) => ({
            name: c.name,
            slug: c.slug,
            parentName: c.parent_name || '',
          })),
          products: (data.products || []).map(mapProductFromApi).filter(Boolean),
          total: data.total ?? 0,
        });
      } catch {
        if (!cancelled) setResults({ categories: [], products: [], total: 0 });
      }
    }, 180);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    setOpen(false);
    if (onNavigate) onNavigate();
    if (trimmed) {
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/products');
    }
  };

  const handleSelect = () => {
    setOpen(false);
    if (onNavigate) onNavigate();
  };

  const highlightMatch = (text) => {
    const q = query.trim();
    if (!q) return text;
    const idx = text.toLowerCase().indexOf(q.toLowerCase());
    if (idx === -1) return text;
    return (
      <>
        {text.slice(0, idx)}
        <strong className="font-bold text-gray-900">{text.slice(idx, idx + q.length)}</strong>
        {text.slice(idx + q.length)}
      </>
    );
  };

  return (
    <div ref={wrapperRef} className="relative w-full">
      <form
        onSubmit={handleSubmit}
        className={`flex items-center w-full transition-colors ${
          mobile
            ? 'bg-[#343942] text-white rounded-full h-10 px-4 border border-[#777777] focus-within:border-white shadow-xs'
            : 'bg-[#353A43] hover:bg-[#3d434d] focus-within:bg-[#353A43] text-white rounded-lg h-10 px-3.5 border border-[#C5C8CE] focus-within:border-white shadow-[0_2px_6px_rgba(0,0,0,0.3)]'
        }`}
      >
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            if (query.trim()) setOpen(true);
          }}
          placeholder="Search products, brands, or models..."
          aria-label="Search products"
          className={`w-full bg-transparent text-[13.5px] outline-none ${
            mobile
              ? 'text-white placeholder:text-white italic'
              : 'text-white placeholder:text-white'
          }`}
        />

        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setOpen(false);
            }}
            aria-label="Clear search"
            className={`p-1 mr-1 rounded-full transition-colors cursor-pointer ${
              mobile
                ? 'text-white/80 hover:text-white'
                : 'text-white/80 hover:text-white'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        )}

        <button
          type="submit"
          aria-label="Submit search"
          className={`p-1 transition-colors cursor-pointer ${
            mobile
              ? 'text-white hover:text-[#FF5414]'
              : 'text-white hover:text-[#FF5414]'
          }`}
        >
          <Search className="w-4 h-4" />
        </button>
      </form>

      {/* Autocomplete Overlay matching Paceven FiboSearch */}
      {open && query.trim().length > 0 && (
        <div className="absolute left-0 right-0 top-full mt-1.5 bg-white text-gray-900 rounded-xl shadow-2xl border border-gray-200 overflow-hidden z-[90] animate-fade-slide">
          {results.categories.length === 0 && results.products.length === 0 ? (
            <div className="p-5 text-center">
              <p className="text-[13.5px] font-medium text-gray-700">
                No products matched &ldquo;{query}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setOpen(false);
                }}
                className="mt-2 text-[12.5px] font-semibold text-[#164571] hover:text-[#FF4800] hover:underline cursor-pointer"
              >
                Clear search
              </button>
            </div>
          ) : (
            <div className="max-h-[420px] overflow-y-auto divide-y divide-gray-100">
              {results.categories.length > 0 && (
                <div className="p-3">
                  <p className="text-[10.5px] font-bold uppercase tracking-wider text-gray-400 px-2 mb-1.5">
                    Categories
                  </p>
                  <div className="space-y-0.5">
                    {results.categories.map((cat) => (
                      <Link
                        key={cat.slug}
                        to={`/category/${cat.slug}`}
                        onClick={handleSelect}
                        className="block px-2 py-1.5 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <div className="text-[13px] text-gray-800">
                          {highlightMatch(cat.name)}
                        </div>
                        {cat.parentName && (
                          <div className="text-[11px] text-gray-400">
                            in {cat.parentName}
                          </div>
                        )}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {results.products.length > 0 && (
                <div className="p-3">
                  <p className="text-[10.5px] font-bold uppercase tracking-wider text-gray-400 px-2 mb-1.5">
                    Products
                  </p>
                  <div className="divide-y divide-gray-50">
                    {results.products.map((prod) => (
                      <Link
                        key={prod.id}
                        to={`/product/${prod.slug}`}
                        onClick={handleSelect}
                        className="flex items-center justify-between gap-3 px-2 py-2 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={prod.image}
                            alt={prod.name}
                            className="w-10 h-10 rounded border border-gray-100 object-contain bg-white p-0.5 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-[13px] text-gray-800 truncate">
                              {highlightMatch(prod.name)}
                            </p>
                            <p className="text-[11px] text-gray-400">
                              (SKU: {prod.sku})
                            </p>
                          </div>
                        </div>
                        <span className="text-[13px] font-semibold text-[#FF4800] shrink-0">
                          {formatPrice(prod.price)}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <Link
                to={`/search?q=${encodeURIComponent(query.trim())}`}
                onClick={handleSelect}
                className="block py-2.5 text-center text-[12px] font-semibold uppercase tracking-wide text-gray-600 hover:text-[#FF4800] hover:bg-[#FFF0E8] transition-colors"
              >
                See all products... ({results.total})
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
