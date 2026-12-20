import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart2,
  Check,
  Heart,
  Minus,
  Plus,
  ShoppingCart,
  Star,
  X,
  ArrowRight,
} from 'lucide-react';
import { formatPrice, getDiscountPercent } from '../../utils/formatters';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useCompare } from '../../context/CompareContext';
import { useToast } from '../../context/ToastContext';

export default function QuickViewModal({ product, onClose }) {
  const [qty, setQty] = useState(1);
  const [activeImage, setActiveImage] = useState(product?.image || '');
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { isInCompare, toggleCompare } = useCompare();
  const { showToast } = useToast();

  useEffect(() => {
    if (product) {
      setQty(1);
      setActiveImage(product.image);
    }
  }, [product]);

  if (!product) return null;

  const gallery = product.gallery?.length ? product.gallery : [product.image];
  const discount = getDiscountPercent(product.price, product.previousPrice);
  const inWishlist = isInWishlist(product.id);
  const inCompare = isInCompare(product.id);

  const handleAdd = async () => {
    const res = await addToCart(product, qty, true);
    if (res?.ok) {
      showToast({
        title: 'Added to cart',
        message: `${qty} × "${product.name}" added to your cart.`,
        actionLabel: 'View cart',
        actionTo: '/cart',
      });
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Quick view: ${product.name}`}
        className="relative z-10 bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200 animate-fade-slide"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center z-10 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
          {/* Gallery */}
          <div>
            <div className="relative aspect-square rounded-xl border border-gray-200 bg-white p-6 flex items-center justify-center overflow-hidden">
              <img
                src={activeImage || product.image}
                alt={product.name}
                className="w-full h-full object-contain"
              />
              {discount > 0 && (
                <span className="absolute top-3 left-3 bg-[#AC2629] text-white text-[12px] font-bold px-2.5 py-0.5 rounded">
                  -{discount}%
                </span>
              )}
            </div>
            {gallery.length > 1 && (
              <div className="flex gap-2 mt-3">
                {gallery.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveImage(img)}
                    className={`w-16 h-16 rounded-lg border p-1 bg-white cursor-pointer ${
                      activeImage === img
                        ? 'border-[#AC2629] ring-1 ring-[#AC2629]'
                        : 'border-gray-200 hover:border-gray-400'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-contain" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex flex-col">
            <div className="flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-wider text-[#1B4289] mb-1">
              <span>{product.brand}</span>
              <span className="text-gray-300">•</span>
              <span className="text-gray-500">SKU: {product.sku}</span>
            </div>

            <h2 className="text-[19px] font-bold text-gray-900 leading-snug mb-2">
              {product.name}
            </h2>

            <div className="flex items-center gap-3 text-[13px] mb-3">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span className="font-semibold text-gray-800">{product.rating.toFixed(1)}</span>
                <span className="text-gray-400">({product.reviewCount} reviews)</span>
              </div>
              <span className="text-emerald-700 font-medium inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                {product.stockStatus || 'In stock'}
              </span>
            </div>

            <div className="mb-3 pb-3 border-b border-gray-100">
              <div className="text-[22px] font-extrabold text-[#FF4800]">
                {formatPrice(product.price)}
              </div>
              {discount > 0 && (
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[13px] text-gray-400 line-through">
                    {formatPrice(product.previousPrice)}
                  </span>
                  <span className="text-[11.5px] font-semibold text-[#AC2629] bg-[#AC2629]/10 px-2 py-0.5 rounded">
                    Save {formatPrice(product.previousPrice - product.price)}
                  </span>
                </div>
              )}
            </div>

            <p className="text-[13px] text-gray-600 leading-relaxed mb-3">
              {product.shortDescription}
            </p>

            <div className="space-y-1.5 mb-4">
              {Object.entries(product.specs || {})
                .slice(0, 4)
                .map(([key, val]) => (
                  <div key={key} className="dt-spec-row text-[12.5px]">
                    <span className="text-gray-500">{key}</span>
                    <span className="dt-spec-dots" />
                    <span className="font-medium text-gray-900">{val}</span>
                  </div>
                ))}
            </div>

            <div className="mt-auto space-y-3 pt-2">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center border border-gray-300 rounded-full overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="w-9 h-10 flex items-center justify-center text-gray-700 hover:bg-gray-100 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-9 text-center text-[13.5px] font-semibold">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
                    className="w-9 h-10 flex items-center justify-center text-gray-700 hover:bg-gray-100 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAdd}
                  className="flex-1 h-10 rounded-full bg-gradient-to-b from-[#FF7900] to-[#FF4000] hover:from-[#E64000] hover:to-[#E64000] border border-[#FF4800] text-white font-semibold text-[13.5px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" />
                  Add to cart
                </button>
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-4 text-[12.5px] text-gray-600">
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product)}
                    className={`flex items-center gap-1 hover:text-[#AC2629] cursor-pointer ${
                      inWishlist ? 'text-[#AC2629] font-semibold' : ''
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${inWishlist ? 'fill-[#AC2629]' : ''}`} />
                    Wishlist
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleCompare(product)}
                    className={`flex items-center gap-1 hover:text-[#1B4289] cursor-pointer ${
                      inCompare ? 'text-[#1B4289] font-semibold' : ''
                    }`}
                  >
                    <BarChart2 className="w-4 h-4" />
                    Compare
                  </button>
                </div>

                <Link
                  to={`/product/${product.slug}`}
                  onClick={onClose}
                  className="text-[13px] font-semibold text-[#1B4289] hover:text-[#AC2629] inline-flex items-center gap-1"
                >
                  Full details
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
