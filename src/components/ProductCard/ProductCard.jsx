import { Link } from 'react-router-dom';
import { BarChart2, Eye, Heart, ShoppingCart, Star, ArrowUpRight } from 'lucide-react';
import { formatPrice, getDiscountPercent } from '../../utils/formatters';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useCompare } from '../../context/CompareContext';
import { useToast } from '../../context/ToastContext';

export default function ProductCard({
  product,
  view = 'grid',
  variant = 'default',
  onQuickView,
}) {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { isInCompare, toggleCompare } = useCompare();
  const { showToast } = useToast();

  const discount = getDiscountPercent(product.price, product.previousPrice);
  const inWishlist = isInWishlist(product.id);
  const inCompare = isInCompare(product.id);
  const specEntries = Object.entries(product.specs || {}).slice(0, 4);

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const res = await addToCart(product, 1, true);
    if (res?.ok) {
      showToast({
        title: 'Added to cart',
        message: `"${product.name}" has been added to your cart.`,
        actionLabel: 'View cart',
        actionTo: '/cart',
      });
    }
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const added = await toggleWishlist(product);
    showToast({
      title: added ? 'Saved to wishlist' : 'Removed from wishlist',
      message: product.name,
      type: added ? 'success' : 'info',
      actionLabel: 'View wishlist',
      actionTo: '/wishlist',
    });
  };

  const handleCompare = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const res = toggleCompare(product);
    if (res.limitReached) {
      showToast({
        title: 'Compare list full',
        message: 'You can compare up to 4 products at a time.',
        type: 'error',
        actionLabel: 'Open compare',
        actionTo: '/compare',
      });
      return;
    }
    showToast({
      title: res.added ? 'Added to compare' : 'Removed from compare',
      message: product.name,
      type: res.added ? 'success' : 'info',
      actionLabel: 'Compare now',
      actionTo: '/compare',
    });
  };

  const handleQuickView = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onQuickView) onQuickView(product);
  };

  if (variant === 'showcase') {
    return (
      <article className="group relative rounded-[20px] border border-[#EEEEEE] bg-white p-3.5 shadow-[0_3px_9px_rgba(0,0,0,0.08)] hover:shadow-[0_6px_18px_rgba(0,0,0,0.13)] transition-all duration-200 flex flex-col h-full">
        {/* Top action row: Wishlist (always visible) + Quick View/Compare on hover */}
        <div className="flex items-center justify-between gap-2 mb-1">
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
            {onQuickView && (
              <button
                type="button"
                onClick={handleQuickView}
                title="Quick view"
                aria-label="Quick view product"
                className="w-7 h-7 rounded-full border border-gray-200 bg-white text-gray-500 hover:border-[#FF4800] hover:text-[#FF4800] flex items-center justify-center transition-colors cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={handleCompare}
              title={inCompare ? 'Remove from Compare' : 'Compare product'}
              aria-label={inCompare ? 'Remove from Compare' : 'Compare product'}
              className={`w-7 h-7 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                inCompare
                  ? 'bg-[#154377] border-[#154377] text-white opacity-100'
                  : 'border-gray-200 bg-white text-gray-500 hover:border-[#154377] hover:text-[#154377]'
              }`}
            >
              <BarChart2 className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleWishlist}
            title={inWishlist ? 'Remove from Wishlist' : 'Add to Wishlist'}
            aria-label={inWishlist ? 'Remove from Wishlist' : 'Add to Wishlist'}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              inWishlist
                ? 'text-[#FF4800]'
                : 'text-[#101318] hover:text-[#FF4800]'
            }`}
          >
            <Heart className={`w-5 h-5 ${inWishlist ? 'fill-[#FF4800]' : ''}`} />
          </button>
        </div>

        {/* Product Image */}
        <Link
          to={`/product/${product.slug}`}
          className="h-[145px] sm:h-[165px] w-full flex items-center justify-center p-2 mb-2.5 overflow-hidden"
        >
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        {/* Product Title & Rating */}
        <div className="flex-1 flex flex-col">
          <h3 className="text-[14.5px] sm:text-[15.5px] font-bold text-[#101318] leading-[1.3] line-clamp-2 mb-1.5 min-h-[40px]">
            <Link
              to={`/product/${product.slug}`}
              className="hover:text-[#FF4800] transition-colors"
            >
              {product.name}
            </Link>
          </h3>

          <div className="flex items-center gap-1.5 text-[12px] text-gray-500 mb-3">
            <div className="flex items-center gap-0.5 text-[#FF9500]">
              <Star className="w-3.5 h-3.5 fill-[#FF9500] text-[#FF9500]" />
              <span className="font-semibold text-[#101318]">
                {(product.rating || 0).toFixed(1)}
              </span>
            </div>
            <span className="text-gray-400">
              ({product.reviewCount || 0}{' '}
              {product.reviewCount === 1 ? 'review' : 'reviews'})
            </span>
          </div>

          {/* Bottom Price & Circular Gradient Cart Button */}
          <div className="mt-auto flex items-end justify-between gap-2 pt-1">
            <div className="min-w-0">
              <div className="text-[18px] sm:text-[19px] font-extrabold text-[#FF4800] leading-tight truncate">
                {formatPrice(product.price)}
              </div>
              {discount > 0 && (
                <div className="text-[11.5px] text-[#42454C] line-through leading-tight mt-0.5 truncate">
                  {formatPrice(product.previousPrice)}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              title="Add to cart"
              aria-label={`Add ${product.name} to cart`}
              className="w-[42px] h-[42px] rounded-full bg-gradient-to-b from-[#FF6900] to-[#FF4000] hover:from-[#E83D00] hover:to-[#E83D00] text-white flex items-center justify-center shrink-0 transition-transform active:scale-95 shadow-xs cursor-pointer"
            >
              <ShoppingCart className="w-[18px] h-[18px]" />
            </button>
          </div>
        </div>
      </article>
    );
  }

  if (view === 'list') {
    return (
      <article className="group rounded-xl border border-gray-200 bg-white p-4 sm:p-5 transition-all hover:shadow-md hover:border-gray-300 grid grid-cols-1 md:grid-cols-[170px_1fr_220px] gap-5 items-center">
        <Link
          to={`/product/${product.slug}`}
          className="relative aspect-square w-full max-w-[170px] mx-auto bg-white rounded-lg flex items-center justify-center p-2 overflow-hidden"
        >
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute top-1.5 left-1.5 flex flex-col gap-1">
            {discount > 0 && (
              <span className="bg-[#AC2629] text-white text-[11px] font-bold px-2 py-0.5 rounded">
                -{discount}%
              </span>
            )}
            {product.isNew && (
              <span className="bg-[#22C55E] text-white text-[11px] font-bold px-2 py-0.5 rounded">
                New
              </span>
            )}
          </div>
        </Link>

        <div className="min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1B4289]">
              {product.brand} • Model: {product.model}
            </span>
            <span className="text-[11px] text-emerald-700 font-medium">
              • {product.stockStatus || 'In stock'}
            </span>
          </div>

          <Link
            to={`/product/${product.slug}`}
            className="block text-[15px] font-semibold text-gray-900 hover:text-[#1B4289] transition-colors leading-snug mb-1.5"
          >
            {product.name}
          </Link>

          <div className="flex items-center gap-1.5 mb-2 text-[12px]">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span className="font-semibold text-gray-800">{product.rating.toFixed(1)}</span>
            <span className="text-gray-400">({product.reviewCount} reviews)</span>
          </div>

          <p className="text-[13px] text-gray-600 line-clamp-2 mb-3">
            {product.shortDescription}
          </p>

          <div className="space-y-1">
            {specEntries.map(([key, val]) => (
              <div key={key} className="dt-spec-row text-[12.5px]">
                <span className="text-gray-500 shrink-0">{key}</span>
                <span className="dt-spec-dots" />
                <span className="font-medium text-gray-800 text-right truncate max-w-[60%]">
                  {val}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-between md:border-l md:border-gray-100 md:pl-5 gap-3">
          <div>
            <div className="text-[18px] font-bold text-[#FF4800]">
              {formatPrice(product.price)}
            </div>
            {discount > 0 && (
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[12px] text-gray-400 line-through">
                  {formatPrice(product.previousPrice)}
                </span>
                <span className="text-[11px] font-semibold text-[#AC2629] border border-[#AC2629]/30 bg-[#AC2629]/5 rounded px-1.5 py-0.5">
                  -{discount}%
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            className="w-full py-2.5 px-4 rounded-lg bg-gradient-to-b from-[#FF6900] to-[#FF4000] hover:from-[#E83D00] hover:to-[#E83D00] text-white font-semibold text-[13px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4" />
            Add to cart
          </button>

          <div className="flex items-center justify-between gap-2 text-[12px] text-gray-600">
            <button
              type="button"
              onClick={handleWishlist}
              className={`flex items-center gap-1 hover:text-[#AC2629] cursor-pointer ${
                inWishlist ? 'text-[#AC2629] font-medium' : ''
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${inWishlist ? 'fill-[#AC2629]' : ''}`} />
              Wishlist
            </button>
            <button
              type="button"
              onClick={handleCompare}
              className={`flex items-center gap-1 hover:text-[#1B4289] cursor-pointer ${
                inCompare ? 'text-[#1B4289] font-medium' : ''
              }`}
            >
              <BarChart2 className="w-3.5 h-3.5" />
              Compare
            </button>
            <Link
              to={`/product/${product.slug}`}
              className="flex items-center gap-0.5 text-[#1B4289] font-medium hover:underline"
            >
              View
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group rounded-xl border border-gray-200 bg-white transition-all duration-200 hover:shadow-md hover:border-gray-300 flex flex-col h-full overflow-hidden">
      <div className="relative aspect-square bg-white p-3.5 flex items-center justify-center overflow-hidden">
        <Link
          to={`/product/${product.slug}`}
          className="w-full h-full flex items-center justify-center"
        >
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        {/* Top-left Discount / New badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col items-start gap-1 pointer-events-none">
          {discount > 0 && (
            <span className="bg-[#AC2629] text-white text-[11px] font-bold px-2 py-0.5 rounded shadow-xs">
              -{discount}%
            </span>
          )}
          {product.isNew && (
            <span className="bg-[#22C55E] text-white text-[11px] font-bold px-2 py-0.5 rounded shadow-xs">
              New
            </span>
          )}
        </div>

        {/* Top-right action icons: Wishlist, Compare, Quick View */}
        <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5 z-10">
          <button
            type="button"
            onClick={handleWishlist}
            title={inWishlist ? 'Remove from Wishlist' : 'Add to Wishlist'}
            aria-label={inWishlist ? 'Remove from Wishlist' : 'Add to Wishlist'}
            className={`w-7 h-7 rounded-full border flex items-center justify-center transition-colors shadow-xs cursor-pointer ${
              inWishlist
                ? 'bg-[#AC2629] border-[#AC2629] text-white'
                : 'bg-white/95 border-gray-200 text-gray-500 hover:border-[#AC2629] hover:text-[#AC2629]'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${inWishlist ? 'fill-white' : ''}`} />
          </button>
          <button
            type="button"
            onClick={handleCompare}
            title={inCompare ? 'Remove from Compare' : 'Compare product'}
            aria-label={inCompare ? 'Remove from Compare' : 'Compare product'}
            className={`w-7 h-7 rounded-full border flex items-center justify-center transition-colors shadow-xs cursor-pointer ${
              inCompare
                ? 'bg-[#1B4289] border-[#1B4289] text-white'
                : 'bg-white/95 border-gray-200 text-gray-500 hover:border-[#1B4289] hover:text-[#1B4289]'
            }`}
          >
            <BarChart2 className="w-3.5 h-3.5" />
          </button>
          {onQuickView && (
            <button
              type="button"
              onClick={handleQuickView}
              title="Quick view"
              aria-label="Quick view product"
              className="w-7 h-7 rounded-full border bg-white/95 border-gray-200 text-gray-500 hover:border-[#1B4289] hover:text-[#1B4289] flex items-center justify-center transition-colors shadow-xs cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="px-3.5 pb-3.5 pt-1 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-1.5 text-[11px] text-gray-500 mb-1">
          <span className="font-semibold uppercase tracking-wide text-[#1B4289] truncate">
            {product.brand}
          </span>
          <span className="truncate text-gray-400">#{product.model}</span>
        </div>

        <h3 className="text-[13.5px] font-semibold text-gray-900 leading-snug line-clamp-2 mb-1">
          <Link
            to={`/product/${product.slug}`}
            className="hover:text-[#1B4289] transition-colors"
          >
            {product.name}
          </Link>
        </h3>

        <p className="text-[11.5px] text-gray-500 line-clamp-2 leading-relaxed mb-2">
          {product.shortDescription}
        </p>

        {/* Compact Specs preview */}
        {specEntries.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {specEntries.slice(0, 2).map(([k, v]) => (
              <span
                key={k}
                className="text-[10.5px] text-gray-600 bg-gray-50 border border-gray-200/80 rounded px-1.5 py-0.5 truncate max-w-full"
              >
                {v}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between gap-2 mt-auto pt-1 mb-2.5 text-[12px]">
          <div className="flex items-center gap-1">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span className="font-medium text-gray-800">{product.rating.toFixed(1)}</span>
            <span className="text-gray-400">({product.reviewCount})</span>
          </div>
          <Link
            to={`/product/${product.slug}`}
            className="text-[11.5px] font-semibold text-[#1B4289] hover:text-[#AC2629] hover:underline whitespace-nowrap"
          >
            View Product
          </Link>
        </div>

        <div className="flex items-end justify-between gap-2 pt-2 border-t border-gray-100">
          <div className="min-w-0">
            <div className="text-[15px] font-bold text-[#FF4800] leading-tight truncate">
              {formatPrice(product.price)}
            </div>
            {discount > 0 && (
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-[11px] text-gray-400 line-through truncate">
                  {formatPrice(product.previousPrice)}
                </span>
                <span className="text-[10px] font-medium text-gray-600 border border-gray-300 rounded px-1">
                  -{discount}%
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            title="Add to cart"
            aria-label={`Add ${product.name} to cart`}
            className="w-9 h-9 rounded-full bg-gradient-to-b from-[#FF6900] to-[#FF4000] hover:from-[#E83D00] hover:to-[#E83D00] text-white flex items-center justify-center shrink-0 transition-transform active:scale-95 shadow-xs cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
