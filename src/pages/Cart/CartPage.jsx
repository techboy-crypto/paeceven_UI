import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatPrice } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';

export default function CartPage() {
  const {
    items,
    subtotal,
    discountAmount,
    totalAfterDiscount,
    promoCode,
    updateQuantity,
    removeFromCart,
    clearCart,
    applyPromoCode,
    removePromoCode,
  } = useCart();

  const [codeInput, setCodeInput] = useState('');
  const [promoFeedback, setPromoFeedback] = useState(null);
  const { showToast } = useToast();

  const handleApplyPromo = async (e) => {
    e.preventDefault();
    const res = await applyPromoCode(codeInput);
    setPromoFeedback(res);
    if (res.ok) setCodeInput('');
  };

  return (
    <main className="dt-container py-6">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[12.5px] text-gray-500 mb-3">
        <Link to="/" className="hover:text-[#1B4289]">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-gray-800 font-medium">Cart contents</span>
      </nav>

      <h1 className="text-[28px] sm:text-[32px] font-extrabold text-gray-900 tracking-tight mb-6">
        Cart contents
      </h1>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-gray-50/70 py-16 px-6 text-center max-w-2xl mx-auto">
          <div className="w-16 h-16 rounded-full bg-white border border-gray-200 text-gray-400 flex items-center justify-center mx-auto mb-4 shadow-xs">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h2 className="text-[20px] font-bold text-gray-900 mb-2">
            Your shopping cart is empty
          </h2>
          <p className="text-[14px] text-gray-500 mb-6 max-w-md mx-auto">
            Browse our laptops, monitors, cameras, networking hardware, and home appliances to build your order.
          </p>
          <Link
            to="/products"
            className="inline-flex items-center justify-center px-7 py-3 rounded-full bg-[#1B4289] hover:bg-[#14336b] text-white text-[13.5px] font-semibold transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-8 items-start">
          {/* Left Items Column */}
          <div>
            <div className="divide-y divide-gray-200 border-t border-b border-gray-200">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4 min-w-0 flex-1">
                    <Link
                      to={`/product/${item.slug}`}
                      className="w-20 h-20 rounded-xl border border-gray-200 bg-white p-2 shrink-0 flex items-center justify-center"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-contain"
                      />
                    </Link>
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#1B4289]">
                        {item.brand}
                      </p>
                      <Link
                        to={`/product/${item.slug}`}
                        className="text-[14.5px] font-semibold text-gray-900 hover:text-[#1B4289] line-clamp-2 leading-snug"
                      >
                        {item.name}
                      </Link>
                      <p className="text-[12px] text-emerald-700 mt-1">
                        • {item.stockStatus || 'In stock'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-5 sm:gap-7 shrink-0">
                    <div>
                      <span className="block text-[10.5px] uppercase tracking-wider text-gray-400">
                        Unit price
                      </span>
                      <span className="text-[14px] font-bold text-[#FF4800]">
                        {formatPrice(item.price)}
                      </span>
                    </div>

                    <div>
                      <span className="block text-[10.5px] uppercase tracking-wider text-gray-400 mb-1">
                        Qty
                      </span>
                      <div className="inline-flex items-center border border-gray-300 rounded-full h-9 px-1 bg-white">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="w-7 h-7 rounded-full flex items-center justify-center text-gray-600 hover:bg-gray-100 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-7 text-center text-[13px] font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="w-7 h-7 rounded-full flex items-center justify-center text-gray-600 hover:bg-gray-100 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="text-right min-w-[105px]">
                      <span className="block text-[10.5px] uppercase tracking-wider text-gray-400">
                        Total price
                      </span>
                      <span className="text-[14.5px] font-extrabold text-[#FF4800]">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        removeFromCart(item.id);
                        showToast({
                          title: 'Removed from cart',
                          message: item.name,
                          type: 'info',
                        });
                      }}
                      aria-label={`Remove ${item.name}`}
                      className="p-2 text-[#AC2629] hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom Actions matching step_57_shot_2 */}
            <div className="flex flex-wrap items-center gap-3 mt-6">
              <Link
                to="/products"
                className="px-6 py-2.5 rounded-full bg-[#1B4289] hover:bg-[#14336b] text-white text-[13px] font-semibold transition-colors"
              >
                Continue shopping
              </Link>
              <button
                type="button"
                onClick={() => {
                  clearCart();
                  showToast({
                    title: 'Cart cleared',
                    message: 'All items were removed from your shopping cart.',
                    type: 'info',
                  });
                }}
                className="px-5 py-2.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 text-[13px] font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear cart
              </button>
            </div>
          </div>

          {/* Right Order Summary Card */}
          <aside className="rounded-2xl border border-gray-200 bg-gray-50/70 p-6">
            <h2 className="text-[17px] font-bold text-gray-900 mb-4">
              Order summary
            </h2>

            <form onSubmit={handleApplyPromo} className="mb-4">
              <label className="block text-[12px] text-gray-600 mb-1.5">
                Gift certificate or promo code (try{' '}
                <strong className="text-gray-800">SAVE500</strong>)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder="Enter code"
                  className="flex-1 h-9 px-3 rounded-lg border border-gray-300 bg-white text-[13px] outline-none focus:border-[#1B4289]"
                />
                <button
                  type="submit"
                  className="px-4 h-9 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-800 text-[13px] font-semibold transition-colors cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {promoFeedback && (
                <p
                  className={`text-[12px] mt-1.5 ${
                    promoFeedback.ok ? 'text-emerald-700' : 'text-[#AC2629]'
                  }`}
                >
                  {promoFeedback.message}
                </p>
              )}
            </form>

            {promoCode && (
              <div className="flex items-center justify-between text-[12.5px] bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-2 rounded-lg mb-3">
                <span>
                  Promo <strong>{promoCode.code}</strong> ({promoCode.label})
                </span>
                <button
                  type="button"
                  onClick={removePromoCode}
                  aria-label="Remove promo code"
                  className="text-emerald-700 hover:text-emerald-900 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="space-y-2.5 text-[13.5px] pt-2 border-t border-gray-200">
              <div className="flex items-center justify-between text-gray-600">
                <span>Subtotal</span>
                <span className="font-bold text-gray-900">{formatPrice(subtotal)}</span>
              </div>

              {discountAmount > 0 && (
                <div className="flex items-center justify-between text-emerald-700">
                  <span>Promo discount</span>
                  <span className="font-semibold">-{formatPrice(discountAmount)}</span>
                </div>
              )}

              <div className="flex items-center justify-between text-gray-600">
                <span>Estimated Shipping</span>
                <span className="text-[12px] text-gray-500">Calculated at checkout</span>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                <span className="text-[15px] font-bold text-gray-900">Total cost</span>
                <span className="text-[18px] font-extrabold text-[#FF4800]">
                  {formatPrice(totalAfterDiscount)}
                </span>
              </div>
            </div>

            <Link
              to="/checkout"
              className="mt-5 w-full h-11 rounded-full bg-[#AC2629] hover:bg-[#8f1d20] text-white font-semibold text-[14px] flex items-center justify-center gap-2 transition-colors shadow-xs"
            >
              <CheckCircle2 className="w-4 h-4" />
              Proceed to checkout
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}
