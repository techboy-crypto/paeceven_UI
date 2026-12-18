import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiClient, extractApiError, unwrapData } from '../api/client';
import { mapCartFromApi } from '../api/mappers';
import { useToast } from './ToastContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { showToast } = useToast();
  const [cart, setCart] = useState(() => mapCartFromApi(null));
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCart = useCallback(async () => {
    try {
      const res = await apiClient.get('/cart/');
      const mapped = mapCartFromApi(unwrapData(res));
      setCart(mapped);
      return mapped;
    } catch {
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  useEffect(() => {
    const onSessionChanged = () => {
      fetchCart();
    };
    window.addEventListener('dukatech:session-changed', onSessionChanged);
    return () => window.removeEventListener('dukatech:session-changed', onSessionChanged);
  }, [fetchCart]);

  const addToCart = async (product, qty = 1, openDrawer = true, variantId = null) => {
    try {
      const res = await apiClient.post('/cart/items/', {
        product_id: product.id,
        variant_id: variantId || null,
        quantity: qty,
      });
      const mapped = mapCartFromApi(unwrapData(res));
      setCart(mapped);
      if (openDrawer) {
        setIsDrawerOpen(true);
      }
      return { ok: true, cart: mapped };
    } catch (err) {
      const { message } = extractApiError(err, 'Could not add product to cart.');
      showToast({
        title: 'Cart notice',
        message,
        type: 'error',
      });
      return { ok: false, message };
    }
  };

  const _findCartItem = (itemOrProductId) =>
    cart.items.find(
      (item) => item.cartItemId === itemOrProductId || item.id === itemOrProductId
    );

  const removeFromCart = async (itemOrProductId) => {
    const target = _findCartItem(itemOrProductId);
    if (!target) return;
    try {
      const res = await apiClient.delete(`/cart/items/${target.cartItemId}/`);
      setCart(mapCartFromApi(unwrapData(res)));
    } catch (err) {
      const { message } = extractApiError(err, 'Could not remove cart item.');
      showToast({ title: 'Cart notice', message, type: 'error' });
    }
  };

  const updateQuantity = async (itemOrProductId, nextQty) => {
    const target = _findCartItem(itemOrProductId);
    if (!target) return;
    if (nextQty <= 0) {
      await removeFromCart(target.cartItemId);
      return;
    }
    try {
      const res = await apiClient.patch(`/cart/items/${target.cartItemId}/`, {
        quantity: nextQty,
      });
      setCart(mapCartFromApi(unwrapData(res)));
    } catch (err) {
      const { message } = extractApiError(err, 'Could not update item quantity.');
      showToast({ title: 'Stock limit', message, type: 'error' });
    }
  };

  const clearCart = async () => {
    try {
      const res = await apiClient.delete('/cart/clear/');
      setCart(mapCartFromApi(unwrapData(res)));
    } catch {
      setCart(mapCartFromApi(null));
    }
  };

  const applyPromoCode = async (rawCode) => {
    const normalized = String(rawCode || '').trim().toUpperCase();
    if (!normalized) {
      return { ok: false, message: 'Please enter a promo code.' };
    }
    try {
      const res = await apiClient.post('/cart/apply-coupon/', { code: normalized });
      const mapped = mapCartFromApi(unwrapData(res));
      setCart(mapped);
      return {
        ok: true,
        message: res?.data?.message || `Applied ${normalized}.`,
      };
    } catch (err) {
      const { message } = extractApiError(err, 'Invalid promo code.');
      return { ok: false, message };
    }
  };

  const removePromoCode = async () => {
    try {
      const res = await apiClient.delete('/cart/remove-coupon/');
      setCart(mapCartFromApi(unwrapData(res)));
    } catch (err) {
      const { message } = extractApiError(err, 'Could not remove coupon.');
      showToast({ title: 'Cart notice', message, type: 'error' });
    }
  };

  return (
    <CartContext.Provider
      value={{
        items: cart.items,
        itemCount: cart.itemCount,
        subtotal: cart.subtotal,
        discountAmount: cart.discountAmount,
        totalAfterDiscount: cart.totalAfterDiscount,
        promoCode: cart.coupon,
        isLoading,
        isDrawerOpen,
        setIsDrawerOpen,
        openDrawer: () => setIsDrawerOpen(true),
        closeDrawer: () => setIsDrawerOpen(false),
        refreshCart: fetchCart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        applyPromoCode,
        removePromoCode,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
