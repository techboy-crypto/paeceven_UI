import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  BarChart2,
  ChevronRight,
  Heart,
  LogOut,
  MapPin,
  Package,
  Plus,
  Trash2,
  User,
} from 'lucide-react';
import { extractApiError } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';
import { useCompare } from '../../context/CompareContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { formatPrice } from '../../utils/formatters';

const TABS = [
  { id: 'overview', label: 'My Account', icon: User, to: '/account' },
  { id: 'orders', label: 'My Orders', icon: Package, to: '/account/orders' },
  { id: 'wishlist', label: 'Wishlist', icon: Heart, to: '/account/wishlist' },
  { id: 'compare', label: 'Comparison List', icon: BarChart2, to: '/account/compare' },
  { id: 'details', label: 'Account Details', icon: User, to: '/account/details' },
  { id: 'addresses', label: 'Address Book', icon: MapPin, to: '/account/addresses' },
];

export default function AccountPage() {
  const { tab } = useParams();
  const activeTab = tab || 'overview';
  const navigate = useNavigate();

  const {
    user,
    isAuthenticated,
    isLoading,
    logout,
    updateProfile,
    orders,
    cancelOrder,
    addresses,
    addAddress,
    removeAddress,
    setDefaultAddress,
  } = useAuth();
  const { items: wishlistItems, removeFromWishlist } = useWishlist();
  const { items: compareItems, removeFromCompare } = useCompare();
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
  });

  const [newAddress, setNewAddress] = useState({
    label: '',
    fullName: '',
    phone: '',
    street: '',
    city: 'Nairobi',
    country: 'Kenya',
    postalCode: '00100',
  });

  useEffect(() => {
    if (user) {
      setProfileForm({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        phone: user.phone || '',
        company: user.company || '',
      });
      setNewAddress((prev) => ({
        ...prev,
        fullName: prev.fullName || `${user.firstName} ${user.lastName}`.trim(),
        phone: prev.phone || user.phone || '',
      }));
    }
  }, [user]);

  if (isLoading) {
    return (
      <main className="dt-container py-12">
        <div className="max-w-4xl mx-auto h-64 rounded-2xl bg-gray-100 animate-pulse" />
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main className="dt-container py-10">
        <div className="max-w-lg mx-auto rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <div className="w-14 h-14 rounded-full bg-blue-50 text-[#1B4289] flex items-center justify-center mx-auto mb-4">
            <User className="w-7 h-7" />
          </div>
          <h1 className="text-[22px] font-extrabold text-gray-900 mb-2">
            Sign in to view your account
          </h1>
          <p className="text-[13.5px] text-gray-500 mb-6">
            Access live order tracking, saved shipping addresses, wishlist, and account details.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              to="/login"
              className="px-6 py-2.5 rounded-full bg-[#1B4289] hover:bg-[#14336b] text-white text-[13.5px] font-semibold"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-6 py-2.5 rounded-full border border-[#AC2629] text-[#AC2629] hover:bg-[#AC2629] hover:text-white text-[13.5px] font-semibold"
            >
              Create Account
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const handleSaveDetails = async (e) => {
    e.preventDefault();
    try {
      await updateProfile(profileForm);
      showToast({
        title: 'Profile updated',
        message: 'Your account details were saved.',
      });
    } catch (err) {
      const { message } = extractApiError(err, 'Could not update profile.');
      showToast({ title: 'Update error', message, type: 'error' });
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!newAddress.label.trim() || !newAddress.street.trim()) return;
    try {
      await addAddress({
        ...newAddress,
        fullName: newAddress.fullName || `${user.firstName} ${user.lastName}`.trim(),
      });
      setNewAddress({
        label: '',
        fullName: `${user.firstName} ${user.lastName}`.trim(),
        phone: user.phone || '',
        street: '',
        city: 'Nairobi',
        country: 'Kenya',
        postalCode: '00100',
      });
      showToast({
        title: 'Address added',
        message: 'New delivery address saved to your address book.',
      });
    } catch (err) {
      const { message } = extractApiError(err, 'Could not save address.');
      showToast({ title: 'Address error', message, type: 'error' });
    }
  };

  return (
    <main className="dt-container py-6">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[12.5px] text-gray-500 mb-4">
        <Link to="/" className="hover:text-[#1B4289]">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-gray-800 font-medium">My Account</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6 items-start">
        {/* Account Sidebar */}
        <aside className="rounded-2xl border border-gray-200 bg-white overflow-hidden">
          <div className="p-4 bg-[#1B4289] text-white">
            <p className="text-[11px] uppercase tracking-wider text-white/75">
              Customer Account
            </p>
            <p className="text-[16px] font-bold truncate">
              {user.firstName} {user.lastName}
            </p>
            <p className="text-[12px] text-white/80 truncate">{user.email}</p>
          </div>

          <nav className="p-2 space-y-0.5">
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <Link
                  key={t.id}
                  to={t.to}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[13.5px] font-medium transition-colors ${
                    active
                      ? 'bg-[#1B4289]/10 text-[#1B4289] font-semibold'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{t.label}</span>
                </Link>
              );
            })}

            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate('/');
                showToast({ title: 'Signed out', type: 'info' });
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[13.5px] font-medium text-[#AC2629] hover:bg-red-50 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </nav>
        </aside>

        {/* Active Panel Content */}
        <section className="rounded-2xl border border-gray-200 bg-white p-6 min-h-[420px]">
          {activeTab === 'overview' && (
            <div>
              <h1 className="text-[22px] font-extrabold text-gray-900 mb-1">
                Hello, {user.firstName} {user.lastName}
              </h1>
              <p className="text-[13.5px] text-gray-500 mb-6">
                Manage your orders, wishlist items, comparison table, and delivery addresses.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <Link
                  to="/account/orders"
                  className="rounded-xl border border-gray-200 p-4 hover:border-[#1B4289] transition-colors"
                >
                  <p className="text-[12px] text-gray-500">Total Orders</p>
                  <p className="text-[24px] font-extrabold text-[#1B4289] mt-1">
                    {orders.length}
                  </p>
                </Link>
                <Link
                  to="/account/wishlist"
                  className="rounded-xl border border-gray-200 p-4 hover:border-[#AC2629] transition-colors"
                >
                  <p className="text-[12px] text-gray-500">Wishlist Items</p>
                  <p className="text-[24px] font-extrabold text-[#AC2629] mt-1">
                    {wishlistItems.length}
                  </p>
                </Link>
                <Link
                  to="/account/compare"
                  className="rounded-xl border border-gray-200 p-4 hover:border-[#1B4289] transition-colors"
                >
                  <p className="text-[12px] text-gray-500">Compared Products</p>
                  <p className="text-[24px] font-extrabold text-gray-900 mt-1">
                    {compareItems.length} / 4
                  </p>
                </Link>
              </div>

              <h2 className="text-[16px] font-bold text-gray-900 mb-3">
                Recent Orders
              </h2>
              {orders.length === 0 ? (
                <p className="text-[13.5px] text-gray-500">You have not placed any orders yet.</p>
              ) : (
                <div className="space-y-3">
                  {orders.slice(0, 2).map((ord) => (
                    <div
                      key={ord.id}
                      className="rounded-xl border border-gray-200 p-4 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-bold text-[14px] text-gray-900">
                          Order #{ord.id}
                        </p>
                        <p className="text-[12px] text-gray-500">
                          {ord.date} • {ord.paymentMethod}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold bg-emerald-50 text-emerald-700 mb-1">
                          {ord.status}
                        </span>
                        <p className="font-bold text-[14px] text-gray-900">
                          {formatPrice(ord.total)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'orders' && (
            <div>
              <h1 className="text-[22px] font-extrabold text-gray-900 mb-5">
                My Orders ({orders.length})
              </h1>
              {orders.length === 0 ? (
                <p className="text-[14px] text-gray-500">You have not placed any orders yet.</p>
              ) : (
                <div className="space-y-4">
                  {orders.map((ord) => (
                    <div
                      key={ord.id}
                      className="rounded-xl border border-gray-200 overflow-hidden"
                    >
                      <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex flex-wrap items-center justify-between gap-2 text-[13px]">
                        <div className="flex flex-wrap items-center gap-4">
                          <span className="font-bold text-gray-900">#{ord.id}</span>
                          <span className="text-gray-500">{ord.date}</span>
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11.5px] font-semibold">
                            {ord.status}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          {ord.rawStatus === 'pending' && (
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await cancelOrder(ord.orderNumber || ord.id);
                                  showToast({
                                    title: 'Order cancelled',
                                    message: `Order #${ord.id} has been cancelled.`,
                                    type: 'info',
                                  });
                                } catch (err) {
                                  const { message } = extractApiError(err, 'Unable to cancel order.');
                                  showToast({ title: 'Cancel error', message, type: 'error' });
                                }
                              }}
                              className="text-[12px] font-semibold text-[#AC2629] hover:underline cursor-pointer"
                            >
                              Cancel Order
                            </button>
                          )}
                          <span className="font-extrabold text-[#AC2629]">
                            Total: {formatPrice(ord.total)}
                          </span>
                        </div>
                      </div>
                      <div className="p-4 space-y-2.5">
                        {ord.items.map((item, idx) => (
                          <div key={`${item.id}-${idx}`} className="flex items-center gap-3">
                            <img
                              src={item.image}
                              alt=""
                              className="w-12 h-12 rounded border border-gray-200 object-contain p-1"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-[13px] font-semibold text-gray-900 truncate">
                                {item.name}
                              </p>
                              <p className="text-[12px] text-gray-500">
                                Qty: {item.quantity} × {formatPrice(item.price)}
                              </p>
                            </div>
                          </div>
                        ))}
                        <p className="text-[12px] text-gray-500 pt-2 border-t border-gray-100">
                          Shipped to: {ord.shippingAddress}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'wishlist' && (
            <div>
              <div className="flex items-center justify-between mb-5">
                <h1 className="text-[22px] font-extrabold text-gray-900">
                  Saved Wishlist ({wishlistItems.length})
                </h1>
                <Link
                  to="/wishlist"
                  className="text-[13px] font-semibold text-[#1B4289] hover:underline"
                >
                  Open full wishlist view →
                </Link>
              </div>
              {wishlistItems.length === 0 ? (
                <p className="text-[14px] text-gray-500">No items saved in your wishlist yet.</p>
              ) : (
                <div className="divide-y divide-gray-100">
                  {wishlistItems.map((item) => (
                    <div key={item.id} className="py-3.5 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={item.image}
                          alt=""
                          className="w-14 h-14 rounded border border-gray-200 object-contain p-1 shrink-0"
                        />
                        <div className="min-w-0">
                          <Link
                            to={`/product/${item.slug}`}
                            className="text-[13.5px] font-semibold text-gray-900 hover:text-[#1B4289] line-clamp-1"
                          >
                            {item.name}
                          </Link>
                          <p className="text-[13px] font-bold text-[#FF4800]">
                            {formatPrice(item.price)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => addToCart(item, 1, true)}
                          className="px-3.5 py-1.5 rounded-full bg-gradient-to-b from-[#FF6900] to-[#FF4000] hover:from-[#E83D00] hover:to-[#E83D00] text-white text-[12px] font-semibold cursor-pointer"
                        >
                          Add to cart
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromWishlist(item.id)}
                          className="p-1.5 text-gray-400 hover:text-[#AC2629] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'compare' && (
            <div>
              <div className="flex items-center justify-between mb-5">
                <h1 className="text-[22px] font-extrabold text-gray-900">
                  Comparison List ({compareItems.length}/4)
                </h1>
                <Link
                  to="/compare"
                  className="px-4 py-2 rounded-full bg-[#1B4289] text-white text-[12.5px] font-semibold"
                >
                  Open Side-by-Side Table
                </Link>
              </div>
              {compareItems.length === 0 ? (
                <p className="text-[14px] text-gray-500">
                  No products selected for comparison yet.
                </p>
              ) : (
                <div className="divide-y divide-gray-100">
                  {compareItems.map((item) => (
                    <div key={item.id} className="py-3.5 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={item.image}
                          alt=""
                          className="w-14 h-14 rounded border border-gray-200 object-contain p-1 shrink-0"
                        />
                        <div className="min-w-0">
                          <Link
                            to={`/product/${item.slug}`}
                            className="text-[13.5px] font-semibold text-gray-900 hover:text-[#1B4289] line-clamp-1"
                          >
                            {item.name}
                          </Link>
                          <p className="text-[12px] text-gray-500">
                            {item.brand} • {item.model} •{' '}
                            <span className="font-semibold text-[#FF4800]">
                              {formatPrice(item.price)}
                            </span>
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCompare(item.id)}
                        className="p-1.5 text-gray-400 hover:text-[#AC2629] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'details' && (
            <div>
              <h1 className="text-[22px] font-extrabold text-gray-900 mb-5">
                Account Details
              </h1>
              <form onSubmit={handleSaveDetails} className="max-w-lg space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12.5px] font-semibold text-gray-700 mb-1">
                      First Name
                    </label>
                    <input
                      type="text"
                      value={profileForm.firstName}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, firstName: e.target.value })
                      }
                      className="w-full h-10 px-3 rounded-lg border border-gray-300 text-[13.5px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12.5px] font-semibold text-gray-700 mb-1">
                      Last Name
                    </label>
                    <input
                      type="text"
                      value={profileForm.lastName}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, lastName: e.target.value })
                      }
                      className="w-full h-10 px-3 rounded-lg border border-gray-300 text-[13.5px]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[12.5px] font-semibold text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    readOnly
                    value={profileForm.email}
                    className="w-full h-10 px-3 rounded-lg border border-gray-200 bg-gray-50 text-gray-500 text-[13.5px]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12.5px] font-semibold text-gray-700 mb-1">
                      Phone
                    </label>
                    <input
                      type="tel"
                      value={profileForm.phone}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, phone: e.target.value })
                      }
                      className="w-full h-10 px-3 rounded-lg border border-gray-300 text-[13.5px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12.5px] font-semibold text-gray-700 mb-1">
                      Company
                    </label>
                    <input
                      type="text"
                      value={profileForm.company}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, company: e.target.value })
                      }
                      className="w-full h-10 px-3 rounded-lg border border-gray-300 text-[13.5px]"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-[#1B4289] hover:bg-[#14336b] text-white text-[13.5px] font-semibold cursor-pointer"
                >
                  Save Changes
                </button>
              </form>
            </div>
          )}

          {activeTab === 'addresses' && (
            <div>
              <h1 className="text-[22px] font-extrabold text-gray-900 mb-5">
                Address Book ({addresses.length})
              </h1>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className={`rounded-xl border p-4 ${
                      addr.isDefault
                        ? 'border-[#1B4289] bg-[#1B4289]/5'
                        : 'border-gray-200'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-bold text-[14px] text-gray-900">
                        {addr.label}
                      </span>
                      {addr.isDefault && (
                        <span className="text-[11px] font-bold uppercase text-[#1B4289] bg-white px-2 py-0.5 rounded-full border border-[#1B4289]/30">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-[13px] text-gray-700">{addr.fullName}</p>
                    <p className="text-[12.5px] text-gray-500">{addr.street}</p>
                    <p className="text-[12.5px] text-gray-500">
                      {addr.city}, {addr.country} {addr.postalCode}
                    </p>
                    <p className="text-[12.5px] text-gray-500 mt-1">{addr.phone}</p>
                    <div className="flex items-center gap-3 mt-3 pt-2 border-t border-gray-200/70 text-[12px]">
                      {!addr.isDefault && (
                        <button
                          type="button"
                          onClick={() => setDefaultAddress(addr.id)}
                          className="font-semibold text-[#1B4289] hover:underline cursor-pointer"
                        >
                          Set as default
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => removeAddress(addr.id)}
                        className="font-semibold text-[#AC2629] hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleAddAddress}
                className="rounded-xl border border-gray-200 bg-gray-50 p-5 space-y-3"
              >
                <h2 className="text-[15px] font-bold text-gray-900 flex items-center gap-1.5">
                  <Plus className="w-4 h-4" />
                  Add New Address
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Address Label (e.g. Branch Office)"
                    value={newAddress.label}
                    onChange={(e) =>
                      setNewAddress({ ...newAddress, label: e.target.value })
                    }
                    className="h-9 px-3 rounded-lg border border-gray-300 bg-white text-[13px]"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Phone Number"
                    value={newAddress.phone}
                    onChange={(e) =>
                      setNewAddress({ ...newAddress, phone: e.target.value })
                    }
                    className="h-9 px-3 rounded-lg border border-gray-300 bg-white text-[13px]"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Street & Building"
                    value={newAddress.street}
                    onChange={(e) =>
                      setNewAddress({ ...newAddress, street: e.target.value })
                    }
                    className="sm:col-span-2 h-9 px-3 rounded-lg border border-gray-300 bg-white text-[13px]"
                  />
                  <input
                    type="text"
                    required
                    placeholder="City"
                    value={newAddress.city}
                    onChange={(e) =>
                      setNewAddress({ ...newAddress, city: e.target.value })
                    }
                    className="h-9 px-3 rounded-lg border border-gray-300 bg-white text-[13px]"
                  />
                  <input
                    type="text"
                    placeholder="Postal Code"
                    value={newAddress.postalCode}
                    onChange={(e) =>
                      setNewAddress({ ...newAddress, postalCode: e.target.value })
                    }
                    className="h-9 px-3 rounded-lg border border-gray-300 bg-white text-[13px]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#1B4289] hover:bg-[#14336b] text-white text-[13px] font-semibold cursor-pointer"
                >
                  Save Address
                </button>
              </form>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
