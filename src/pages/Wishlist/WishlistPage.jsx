import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import ProductCard from '../../components/ProductCard/ProductCard';
import QuickViewModal from '../../components/QuickView/QuickViewModal';

export default function WishlistPage() {
  const { items, clearWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const handleAddAllToCart = async () => {
    let addedCount = 0;
    for (const item of items) {
      const res = await addToCart(item, 1, false);
      if (res?.ok) addedCount += 1;
    }
    if (addedCount > 0) {
      showToast({
        title: 'Added all to cart',
        message: `${addedCount} saved items moved to your shopping cart.`,
        actionLabel: 'View cart',
        actionTo: '/cart',
      });
    }
  };

  return (
    <main className="dt-container py-6">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[12.5px] text-gray-500 mb-3">
        <Link to="/" className="hover:text-[#1B4289]">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-gray-800 font-medium">Wishlist</span>
      </nav>

      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-extrabold text-gray-900 tracking-tight">
            My Wishlist ({items.length})
          </h1>
          <p className="text-[13.5px] text-gray-500 mt-0.5">
            Saved electronics persisted locally across refreshes.
          </p>
        </div>

        {items.length > 0 && (
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleAddAllToCart}
              className="px-5 py-2.5 rounded-full bg-gradient-to-b from-[#FF7900] to-[#FF4000] hover:from-[#E64000] hover:to-[#E64000] border border-[#FF4800] text-white text-[13px] font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              Add All to Cart
            </button>
            <button
              type="button"
              onClick={clearWishlist}
              className="px-4 py-2.5 rounded-full border border-gray-300 hover:border-gray-400 text-gray-700 text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              Clear
            </button>
          </div>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-gray-50/70 py-16 px-6 text-center max-w-xl mx-auto">
          <div className="w-16 h-16 rounded-full bg-red-50 text-[#AC2629] flex items-center justify-center mx-auto mb-4">
            <Heart className="w-8 h-8" />
          </div>
          <h2 className="text-[20px] font-bold text-gray-900 mb-2">
            Your wishlist is currently empty
          </h2>
          <p className="text-[13.5px] text-gray-500 mb-6">
            Click the heart icon on any product card or product page to save your favorite electronics for later.
          </p>
          <Link
            to="/products"
            className="inline-block px-6 py-2.5 rounded-full bg-[#1B4289] hover:bg-[#14336b] text-white text-[13.5px] font-semibold"
          >
            Discover Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {items.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onQuickView={setQuickViewProduct}
            />
          ))}
        </div>
      )}

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </main>
  );
}
