import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatPrice } from '../../utils/formatters';

export default function CartDrawer() {
  const {
    items,
    itemCount,
    subtotal,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeFromCart,
  } = useCart();

  if (!isDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[1px] transition-opacity"
        onClick={closeDrawer}
      />

      {/* Drawer Panel (380px wide matching Paceven) */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Cart"
        className="relative z-10 w-full max-w-[380px] bg-white h-full shadow-2xl flex flex-col animate-fade-slide"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
          <div className="flex items-baseline gap-2">
            <h2 className="text-[17px] font-bold text-gray-900">Shopping Cart</h2>
            <span className="text-[13px] text-gray-500">
              ({itemCount} {itemCount === 1 ? 'item' : 'items'})
            </span>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close cart drawer"
            className="p-1.5 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
              <div className="w-16 h-16 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center mb-4">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <h3 className="text-[16px] font-semibold text-gray-900 mb-1">
                Your shopping cart is empty
              </h3>
              <p className="text-[13px] text-gray-500 mb-5 max-w-[240px]">
                Add laptops, monitors, cameras, or appliances to see them here.
              </p>
              <Link
                to="/products"
                onClick={closeDrawer}
                className="px-5 py-2.5 rounded-full bg-[#1B4289] hover:bg-[#14336b] text-white text-[13px] font-semibold transition-colors"
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {items.map((item) => (
                <li key={item.id} className="py-3.5 first:pt-0 flex gap-3.5">
                  <Link
                    to={`/product/${item.slug}`}
                    onClick={closeDrawer}
                    className="w-16 h-16 rounded-lg border border-gray-200 bg-white p-1.5 shrink-0 flex items-center justify-center overflow-hidden"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-contain"
                    />
                  </Link>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/product/${item.slug}`}
                        onClick={closeDrawer}
                        className="text-[13px] font-semibold text-gray-900 hover:text-[#1B4289] line-clamp-2 leading-snug"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="w-5 h-5 rounded-full bg-gray-200 hover:bg-[#AC2629] text-gray-600 hover:text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>

                    <p className="text-[11px] uppercase tracking-wide text-gray-400 mt-0.5">
                      {item.brand}
                    </p>

                    <div className="flex items-center justify-between gap-2 mt-2">
                      <span className="text-[13.5px] font-bold text-[#FF4800]">
                        {formatPrice(item.price)}
                      </span>

                      <div className="inline-flex items-center border border-gray-200 rounded-md overflow-hidden">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-gray-100 cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-8 text-center text-[12.5px] font-semibold text-gray-900">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-gray-100 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Sticky Footer */}
        {items.length > 0 && (
          <div className="border-t border-gray-200 px-5 py-4 bg-white space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[14px] text-gray-600">Subtotal</span>
              <span className="text-[16px] font-bold text-[#FF4800]">
                {formatPrice(subtotal)}
              </span>
            </div>
            <p className="text-[12px] text-gray-500">
              Shipping &amp; taxes calculated at checkout
            </p>
            <div className="space-y-2 pt-1">
              <Link
                to="/cart"
                onClick={closeDrawer}
                className="w-full py-2.5 px-4 rounded-lg border border-[#1B4289] text-[#1B4289] hover:bg-[#1B4289]/5 font-semibold text-[13.5px] flex items-center justify-center transition-colors"
              >
                View Cart
              </Link>
              <Link
                to="/checkout"
                onClick={closeDrawer}
                className="w-full py-2.5 px-4 rounded-lg bg-[#1B4289] hover:bg-[#14336b] text-white font-semibold text-[13.5px] flex items-center justify-center gap-1.5 transition-colors"
              >
                Checkout
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={closeDrawer}
                className="w-full py-1.5 text-[12.5px] font-medium text-gray-500 hover:text-gray-800 cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
