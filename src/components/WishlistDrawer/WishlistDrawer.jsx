import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2, X } from 'lucide-react';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { formatPrice } from '../../utils/formatters';

export default function WishlistDrawer() {
  const { items, wishlistCount, isDrawerOpen, closeDrawer, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { showToast } = useToast();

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
        aria-label="Wishlist Drawer"
        className="relative z-10 w-full max-w-[380px] bg-white h-full shadow-2xl flex flex-col animate-fade-slide"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <div className="flex items-baseline gap-2">
            <h2 className="text-[17px] font-bold text-gray-900">Wishlist</h2>
            <span className="text-[13px] text-gray-500">({wishlistCount})</span>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close wishlist"
            className="p-1.5 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
              <div className="w-16 h-16 rounded-full bg-red-50 text-[#AC2629] flex items-center justify-center mb-4">
                <Heart className="w-7 h-7" />
              </div>
              <h3 className="text-[16px] font-semibold text-gray-900 mb-1">
                No saved products yet
              </h3>
              <p className="text-[13px] text-gray-500 mb-5 max-w-[240px]">
                Tap the heart icon on any item to keep track of products you love.
              </p>
              <Link
                to="/products"
                onClick={closeDrawer}
                className="px-5 py-2.5 rounded-full bg-[#1B4289] text-white text-[13px] font-semibold hover:bg-[#14336b]"
              >
                Explore Products
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {items.map((item) => (
                <li key={item.id} className="py-3.5 first:pt-0 flex gap-3.5">
                  <Link
                    to={`/product/${item.slug}`}
                    onClick={closeDrawer}
                    className="w-16 h-16 rounded-lg border border-gray-200 p-1.5 shrink-0 flex items-center justify-center bg-white"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-contain"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/product/${item.slug}`}
                      onClick={closeDrawer}
                      className="text-[13px] font-semibold text-gray-900 hover:text-[#1B4289] line-clamp-2"
                    >
                      {item.name}
                    </Link>
                    <p className="text-[13.5px] font-bold text-[#FF4800] mt-1">
                      {formatPrice(item.price)}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await addToCart(item, 1, false);
                          if (res?.ok) {
                            showToast({
                              title: 'Moved to cart',
                              message: item.name,
                              actionLabel: 'View cart',
                              actionTo: '/cart',
                            });
                          }
                        }}
                        className="px-3 py-1.5 rounded-md bg-gradient-to-b from-[#FF6900] to-[#FF4000] hover:from-[#E83D00] hover:to-[#E83D00] text-white text-[11.5px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <ShoppingCart className="w-3 h-3" />
                        Add to Cart
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromWishlist(item.id)}
                        className="p-1.5 text-gray-400 hover:text-[#AC2629] cursor-pointer"
                        aria-label={`Remove ${item.name} from wishlist`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="border-t border-gray-200 px-5 py-4">
          <Link
            to="/wishlist"
            onClick={closeDrawer}
            className="w-full py-2.5 px-4 rounded-lg bg-[#1B4289] hover:bg-[#14336b] text-white font-semibold text-[13.5px] flex items-center justify-center transition-colors"
          >
            View Full Wishlist
          </Link>
        </div>
      </aside>
    </div>
  );
}
