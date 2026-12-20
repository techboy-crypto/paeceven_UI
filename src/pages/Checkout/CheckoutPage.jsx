import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronRight,
  CreditCard,
  Lock,
  ShoppingBag,
  Smartphone,
  Truck,
} from 'lucide-react';
import { apiClient, extractApiError, unwrapData } from '../../api/client';
import { mapOrderFromApi } from '../../api/mappers';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatPrice } from '../../utils/formatters';

const FALLBACK_SHIPPING = [
  { code: 'standard', label: 'Standard Courier Delivery (1–2 business days)', cost: 500 },
  { code: 'express', label: 'Express Same-Day Nairobi Dispatch', cost: 1200 },
  { code: 'pickup', label: 'Store Pickup — Tech Hub Plaza M2', cost: 0 },
];

const PAYMENT_ICONS = {
  mpesa: Smartphone,
  card: CreditCard,
  cod: Truck,
};

const FALLBACK_PAYMENTS = [
  {
    code: 'mpesa',
    title: 'M-Pesa Mobile Money',
    subtitle: 'Instant STK push prompt to your Safaricom M-Pesa phone number',
  },
  {
    code: 'card',
    title: 'Visa / Mastercard',
    subtitle: 'Pay securely using debit or credit card',
  },
  {
    code: 'cod',
    title: 'Pay on Delivery',
    subtitle: 'Cash or mobile transfer upon courier arrival',
  },
];

export default function CheckoutPage() {
  const { items, subtotal, discountAmount, totalAfterDiscount, refreshCart } = useCart();
  const { user, isAuthenticated, addresses, addOrder } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [shippingMethods, setShippingMethods] = useState(FALLBACK_SHIPPING);
  const [paymentMethods, setPaymentMethods] = useState(FALLBACK_PAYMENTS);
  const [selectedAddressId, setSelectedAddressId] = useState('');

  const [form, setForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: '',
    city: 'Nairobi',
    country: 'Kenya',
    postalCode: '00100',
  });
  const [shippingId, setShippingId] = useState('standard');
  const [paymentId, setPaymentId] = useState('mpesa');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([apiClient.get('/shipping-methods/'), apiClient.get('/payments/methods/')])
      .then(([shipRes, payRes]) => {
        if (cancelled) return;
        const shipList = (unwrapData(shipRes) || []).map((m) => ({
          ...m,
          cost: Number(m.cost) || 0,
        }));
        if (shipList.length > 0) {
          setShippingMethods(shipList);
          setShippingId((prev) =>
            shipList.some((m) => m.code === prev) ? prev : shipList[0].code
          );
        }
        const payList = unwrapData(payRes) || [];
        if (payList.length > 0) {
          setPaymentMethods(payList);
          setPaymentId((prev) =>
            payList.some((p) => p.code === prev) ? prev : payList[0].code
          );
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        firstName: prev.firstName || user.firstName || '',
        lastName: prev.lastName || user.lastName || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
      }));
    }
  }, [user]);

  useEffect(() => {
    if (addresses.length > 0 && !selectedAddressId) {
      const def = addresses.find((a) => a.isDefault) || addresses[0];
      setSelectedAddressId(def.id);
      setForm((prev) => ({
        ...prev,
        phone: prev.phone || def.phone || '',
        address: prev.address || def.street || '',
        city: def.city || prev.city,
        country: def.country || prev.country,
        postalCode: def.postalCode || prev.postalCode,
      }));
    }
  }, [addresses, selectedAddressId]);

  const selectedShipping =
    shippingMethods.find((m) => m.code === shippingId) || shippingMethods[0];
  const finalTotal = totalAfterDiscount + (selectedShipping?.cost || 0);

  const validate = () => {
    if (selectedAddressId) return true;
    const nextErrors = {};
    if (!form.firstName.trim()) nextErrors.firstName = 'First name is required';
    if (!form.lastName.trim()) nextErrors.lastName = 'Last name is required';
    if (!/\S+@\S+\.\S+/.test(form.email)) nextErrors.email = 'Valid email is required';
    if (!form.phone.trim()) nextErrors.phone = 'Phone number is required';
    if (!form.address.trim()) nextErrors.address = 'Shipping address is required';
    if (!form.city.trim()) nextErrors.city = 'City is required';
    if (!form.country.trim()) nextErrors.country = 'Country is required';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (items.length === 0) return;
    if (!isAuthenticated) {
      showToast({
        title: 'Sign in to complete checkout',
        message: 'Your cart will automatically stay synced after signing in.',
        type: 'info',
        actionLabel: 'Sign in',
        actionTo: '/login',
      });
      navigate('/login');
      return;
    }
    if (!validate()) return;

    setSubmitting(true);
    setErrors({});
    try {
      const orderPayload = selectedAddressId
        ? {
            shipping_method: shippingId,
            address_id: selectedAddressId,
            phone: form.phone.trim(),
            email: form.email.trim(),
          }
        : {
            shipping_method: shippingId,
            first_name: form.firstName.trim(),
            last_name: form.lastName.trim(),
            email: form.email.trim(),
            phone: form.phone.trim(),
            street: form.address.trim(),
            city: form.city.trim(),
            country: form.country.trim(),
            postal_code: form.postalCode.trim(),
          };

      const orderRes = await apiClient.post('/orders/', orderPayload);
      const rawOrder = unwrapData(orderRes);

      let paymentData = null;
      try {
        const payRes = await apiClient.post('/payments/initiate/', {
          order_number: rawOrder.order_number,
          provider: paymentId,
          phone: form.phone.trim(),
        });
        paymentData = unwrapData(payRes);
      } catch {
        // order is still safely recorded even if payment initiation fails
      }

      const mappedOrder = mapOrderFromApi(rawOrder);
      const paymentMethodLabel =
        paymentMethods.find((p) => p.code === paymentId)?.title || paymentId.toUpperCase();

      const confirmed = {
        ...mappedOrder,
        paymentMethod: paymentMethodLabel,
        transactionId: paymentData?.transaction_id || null,
        paymentStatus: paymentData?.status || 'pending',
        customerName:
          rawOrder.customer_name || `${form.firstName} ${form.lastName}`.trim(),
      };

      addOrder(confirmed);
      await refreshCart();
      setPlacedOrder(confirmed);
      showToast({
        title: 'Order confirmed',
        message: `Order #${confirmed.orderNumber} has been placed.`,
      });
    } catch (err) {
      const { message, fieldErrors } = extractApiError(
        err,
        'Unable to place order. Please review your details.'
      );
      setErrors(fieldErrors);
      showToast({
        title: 'Checkout error',
        message,
        type: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    return (
      <main className="dt-container py-10">
        <div className="max-w-2xl mx-auto rounded-2xl border border-gray-200 bg-white p-8 shadow-sm text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <span className="inline-block px-3 py-1 rounded-full bg-blue-50 text-[#1B4289] text-[12px] font-semibold mb-3">
            Order Placed Successfully
          </span>
          <h1 className="text-[26px] font-extrabold text-gray-900 mb-2">
            Thank you, {placedOrder.customerName}!
          </h1>
          <p className="text-[14px] text-gray-600 mb-6">
            Your order <strong className="text-gray-900">#{placedOrder.orderNumber}</strong> has been confirmed and saved to your account order history.
          </p>

          <div className="rounded-xl bg-gray-50 border border-gray-200 p-5 text-left text-[13.5px] space-y-2 mb-6">
            <div className="flex justify-between">
              <span className="text-gray-500">Order Reference</span>
              <span className="font-bold text-gray-900">{placedOrder.orderNumber}</span>
            </div>
            {placedOrder.transactionId && (
              <div className="flex justify-between">
                <span className="text-gray-500">Payment Transaction</span>
                <span className="font-mono text-[12.5px] font-semibold text-gray-800">
                  {placedOrder.transactionId} ({placedOrder.paymentStatus})
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-gray-500">Shipping Address</span>
              <span className="font-medium text-gray-900 text-right">
                {placedOrder.shippingAddress}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Payment Method</span>
              <span className="font-medium text-gray-900">{placedOrder.paymentMethod}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-gray-200">
              <span className="font-bold text-gray-900">Total Amount</span>
              <span className="font-extrabold text-[#AC2629]">
                {formatPrice(placedOrder.total)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/account/orders"
              className="px-6 py-2.5 rounded-full bg-[#1B4289] hover:bg-[#14336b] text-white text-[13.5px] font-semibold"
            >
              View My Orders
            </Link>
            <Link
              to="/products"
              className="px-6 py-2.5 rounded-full border border-gray-300 hover:border-gray-400 text-gray-800 text-[13.5px] font-semibold"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="dt-container py-6">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[12.5px] text-gray-500 mb-3">
        <Link to="/" className="hover:text-[#1B4289]">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/cart" className="hover:text-[#1B4289]">
          Cart
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-gray-800 font-medium">Checkout</span>
      </nav>

      <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
        <h1 className="text-[28px] sm:text-[32px] font-extrabold text-gray-900 tracking-tight">
          Checkout
        </h1>
        <span className="inline-flex items-center gap-1.5 text-[12.5px] text-gray-500 bg-gray-100 px-3 py-1.5 rounded-full">
          <Lock className="w-3.5 h-3.5 text-[#1B4289]" />
          Secure Encrypted Checkout
        </span>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-gray-50 p-12 text-center max-w-xl mx-auto">
          <ShoppingBag className="w-10 h-10 text-gray-400 mx-auto mb-3" />
          <h2 className="text-[18px] font-bold text-gray-900 mb-1.5">
            Your cart is empty
          </h2>
          <p className="text-[13.5px] text-gray-500 mb-5">
            Add products to your cart before proceeding to checkout.
          </p>
          <Link
            to="/products"
            className="inline-block px-6 py-2.5 rounded-full bg-[#1B4289] text-white text-[13.5px] font-semibold"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handlePlaceOrder}
          className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8 items-start"
        >
          <div className="space-y-6">
            {!isAuthenticated && (
              <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-[13px] text-gray-700">
                  Please sign in or create an account to confirm your order and track delivery.
                </p>
                <div className="flex gap-2">
                  <Link
                    to="/login"
                    className="px-4 py-1.5 rounded-full bg-[#1B4289] text-white text-[12.5px] font-semibold"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="px-4 py-1.5 rounded-full border border-[#1B4289] text-[#1B4289] text-[12.5px] font-semibold"
                  >
                    Register
                  </Link>
                </div>
              </div>
            )}

            {/* Customer & Shipping Information */}
            <section className="rounded-2xl border border-gray-200 bg-white p-6">
              <h2 className="text-[17px] font-bold text-gray-900 mb-4">
                1. Customer &amp; Shipping Information
              </h2>

              {isAuthenticated && addresses.length > 0 && (
                <div className="mb-5 space-y-2">
                  <p className="text-[12.5px] font-semibold text-gray-700">
                    Saved Shipping Addresses
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {addresses.map((addr) => (
                      <label
                        key={addr.id}
                        className={`p-3 rounded-xl border cursor-pointer text-[12.5px] transition-colors ${
                          selectedAddressId === addr.id
                            ? 'border-[#1B4289] bg-[#1B4289]/5'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="flex items-center gap-2 font-bold text-gray-900 mb-0.5">
                          <input
                            type="radio"
                            name="savedAddress"
                            checked={selectedAddressId === addr.id}
                            onChange={() => setSelectedAddressId(addr.id)}
                          />
                          <span>{addr.label}</span>
                        </div>
                        <p className="text-gray-600 pl-5">{addr.street}, {addr.city}</p>
                        <p className="text-gray-500 pl-5">{addr.phone}</p>
                      </label>
                    ))}
                    <label
                      className={`p-3 rounded-xl border cursor-pointer text-[12.5px] flex items-center gap-2 font-semibold ${
                        selectedAddressId === ''
                          ? 'border-[#1B4289] bg-[#1B4289]/5 text-[#1B4289]'
                          : 'border-gray-200 text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="savedAddress"
                        checked={selectedAddressId === ''}
                        onChange={() => setSelectedAddressId('')}
                      />
                      <span>Use a different shipping address</span>
                    </label>
                  </div>
                </div>
              )}

              {(!isAuthenticated || addresses.length === 0 || selectedAddressId === '') && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12.5px] font-semibold text-gray-700 mb-1">
                      First Name *
                    </label>
                    <input
                      type="text"
                      value={form.firstName}
                      onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                      placeholder="e.g. Amina"
                      className="w-full h-10 px-3.5 rounded-lg border border-gray-300 text-[13.5px] outline-none focus:border-[#1B4289]"
                    />
                    {(errors.firstName || errors.first_name) && (
                      <p className="text-[11.5px] text-[#AC2629] mt-1">
                        {errors.firstName || errors.first_name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-semibold text-gray-700 mb-1">
                      Last Name *
                    </label>
                    <input
                      type="text"
                      value={form.lastName}
                      onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                      placeholder="e.g. Mwangi"
                      className="w-full h-10 px-3.5 rounded-lg border border-gray-300 text-[13.5px] outline-none focus:border-[#1B4289]"
                    />
                    {(errors.lastName || errors.last_name) && (
                      <p className="text-[11.5px] text-[#AC2629] mt-1">
                        {errors.lastName || errors.last_name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-semibold text-gray-700 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="name@example.com"
                      className="w-full h-10 px-3.5 rounded-lg border border-gray-300 text-[13.5px] outline-none focus:border-[#1B4289]"
                    />
                    {errors.email && (
                      <p className="text-[11.5px] text-[#AC2629] mt-1">{errors.email}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-semibold text-gray-700 mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+254 700 123 456"
                      className="w-full h-10 px-3.5 rounded-lg border border-gray-300 text-[13.5px] outline-none focus:border-[#1B4289]"
                    />
                    {errors.phone && (
                      <p className="text-[11.5px] text-[#AC2629] mt-1">{errors.phone}</p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[12.5px] font-semibold text-gray-700 mb-1">
                      Shipping Address *
                    </label>
                    <input
                      type="text"
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                      placeholder="Street, building, floor, or apartment"
                      className="w-full h-10 px-3.5 rounded-lg border border-gray-300 text-[13.5px] outline-none focus:border-[#1B4289]"
                    />
                    {(errors.address || errors.street) && (
                      <p className="text-[11.5px] text-[#AC2629] mt-1">
                        {errors.address || errors.street}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[12.5px] font-semibold text-gray-700 mb-1">
                      City *
                    </label>
                    <input
                      type="text"
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      className="w-full h-10 px-3.5 rounded-lg border border-gray-300 text-[13.5px] outline-none focus:border-[#1B4289]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[12.5px] font-semibold text-gray-700 mb-1">
                        Country *
                      </label>
                      <input
                        type="text"
                        value={form.country}
                        onChange={(e) => setForm({ ...form, country: e.target.value })}
                        className="w-full h-10 px-3.5 rounded-lg border border-gray-300 text-[13.5px] outline-none focus:border-[#1B4289]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12.5px] font-semibold text-gray-700 mb-1">
                        Postal Code
                      </label>
                      <input
                        type="text"
                        value={form.postalCode}
                        onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                        className="w-full h-10 px-3.5 rounded-lg border border-gray-300 text-[13.5px] outline-none focus:border-[#1B4289]"
                      />
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* Delivery Option */}
            <section className="rounded-2xl border border-gray-200 bg-white p-6">
              <h2 className="text-[17px] font-bold text-gray-900 mb-4">
                2. Shipping Method
              </h2>
              <div className="space-y-2.5">
                {shippingMethods.map((method) => (
                  <label
                    key={method.code}
                    className={`flex items-center justify-between gap-4 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                      shippingId === method.code
                        ? 'border-[#1B4289] bg-[#1B4289]/5'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <span className="flex items-center gap-3 text-[13.5px] font-medium text-gray-800">
                      <input
                        type="radio"
                        name="shipping"
                        checked={shippingId === method.code}
                        onChange={() => setShippingId(method.code)}
                      />
                      {method.label}
                    </span>
                    <span className="font-bold text-[13.5px] text-gray-900 shrink-0">
                      {method.cost === 0 ? 'Free' : formatPrice(method.cost)}
                    </span>
                  </label>
                ))}
              </div>
            </section>

            {/* Payment Method */}
            <section className="rounded-2xl border border-gray-200 bg-white p-6">
              <h2 className="text-[17px] font-bold text-gray-900 mb-1">
                3. Payment Method
              </h2>
              <p className="text-[12.5px] text-gray-500 mb-4">
                Choose your preferred payment method to initiate order processing.
              </p>

              <div className="space-y-2.5">
                {paymentMethods.map((pm) => {
                  const Icon = PAYMENT_ICONS[pm.code] || CreditCard;
                  return (
                    <label
                      key={pm.code}
                      className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                        paymentId === pm.code
                          ? 'border-[#1B4289] bg-[#1B4289]/5'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentId === pm.code}
                        onChange={() => setPaymentId(pm.code)}
                        className="mt-1"
                      />
                      <Icon className="w-5 h-5 text-[#1B4289] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[13.5px] font-semibold text-gray-900">
                          {pm.title}
                        </p>
                        <p className="text-[12px] text-gray-500">{pm.subtitle}</p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right Order Summary */}
          <aside className="rounded-2xl border border-gray-200 bg-gray-50/70 p-6 sticky top-28">
            <h2 className="text-[17px] font-bold text-gray-900 mb-4">
              Order Summary ({items.reduce((s, i) => s + i.quantity, 0)} items)
            </h2>

            <div className="divide-y divide-gray-200 max-h-64 overflow-y-auto mb-4 pr-1">
              {items.map((item) => (
                <div key={item.cartItemId || item.id} className="py-2.5 flex items-center gap-3">
                  <img
                    src={item.image}
                    alt=""
                    className="w-12 h-12 rounded-lg border border-gray-200 bg-white p-1 object-contain shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-[12.5px] font-semibold text-gray-900 line-clamp-1">
                      {item.name}
                    </p>
                    <p className="text-[11.5px] text-gray-500">Qty: {item.quantity}</p>
                  </div>
                  <span className="text-[12.5px] font-bold text-[#FF4800] shrink-0">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-[13.5px] pt-3 border-t border-gray-200">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span className="font-semibold text-gray-900">{formatPrice(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Promo discount</span>
                  <span className="font-semibold">-{formatPrice(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span className="font-semibold text-gray-900">
                  {(selectedShipping?.cost || 0) === 0
                    ? 'Free'
                    : formatPrice(selectedShipping.cost)}
                </span>
              </div>
              <div className="flex justify-between pt-3 border-t border-gray-200">
                <span className="text-[15px] font-bold text-gray-900">Total</span>
                <span className="text-[19px] font-extrabold text-[#FF4800]">
                  {formatPrice(finalTotal)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-5 w-full h-11 rounded-full bg-[#AC2629] hover:bg-[#8f1d20] disabled:opacity-60 text-white font-semibold text-[14px] flex items-center justify-center gap-2 transition-colors shadow-xs cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              {submitting ? 'Processing Order...' : 'Place Order'}
            </button>
          </aside>
        </form>
      )}
    </main>
  );
}
