import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BarChart2,
  ChevronDown,
  Heart,
  LogOut,
  Menu,
  Package,
  Phone,
  ShoppingCart,
  User,
} from 'lucide-react';
import SearchBar from '../SearchBar/SearchBar';
import MegaMenu from '../MegaMenu/MegaMenu';
import MobileMenuDrawer from '../Navigation/MobileMenuDrawer';
import RequestCallModal from './RequestCallModal';
import { useStoreData } from '../../context/StoreDataContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useCompare } from '../../context/CompareContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function Header() {
  const { categories: mainCategories } = useStoreData();
  const [megaOpen, setMegaOpen] = useState(false);
  const [activeMegaCat, setActiveMegaCat] = useState(null);
  const currentMegaCat = activeMegaCat || mainCategories[0]?.id;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [phoneDropdownOpen, setPhoneDropdownOpen] = useState(false);
  const [accountDropdownOpen, setAccountDropdownOpen] = useState(false);
  const [callbackModalOpen, setCallbackModalOpen] = useState(false);

  const phoneRef = useRef(null);
  const accountRef = useRef(null);
  const headerRef = useRef(null);
  const navigate = useNavigate();

  const { itemCount, openDrawer: openCartDrawer } = useCart();
  const { wishlistCount, openDrawer: openWishlistDrawer } = useWishlist();
  const { compareCount, openDrawer: openCompareDrawer } = useCompare();
  const { isAuthenticated, user, logout } = useAuth();
  const { showToast } = useToast();

  useEffect(() => {
    const handleOutside = (e) => {
      if (phoneRef.current && !phoneRef.current.contains(e.target)) {
        setPhoneDropdownOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountDropdownOpen(false);
      }
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setMegaOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <>
      <header ref={headerRef} className="sticky top-0 z-50 w-full bg-[#1B4289] text-white shadow-sm">
        {/* Top Information Bar (Desktop >= lg) */}
        <div className="hidden lg:block border-b border-white/15 bg-[#1B4289]">
          <div className="dt-container h-8 flex items-center justify-end gap-5 text-[12px] text-white/90">
            <Link to="/info/delivery" className="hover:text-white transition-colors">
              Delivery and payment
            </Link>
            <Link to="/info/returns" className="hover:text-white transition-colors">
              Returns
            </Link>
            <Link to="/info/stores" className="hover:text-white transition-colors">
              Store locator
            </Link>
            <Link to="/contact" className="hover:text-white transition-colors">
              Contacts
            </Link>
            <Link to="/info/about" className="hover:text-white transition-colors">
              Information
            </Link>
          </div>
        </div>

        {/* Main Header Bar */}
        <div className="dt-container py-2.5 lg:py-0 lg:h-16 flex flex-col lg:flex-row lg:items-center gap-2.5 lg:gap-5">
          <div className="flex items-center justify-between lg:justify-start gap-3 sm:gap-4 w-full lg:w-auto shrink-0">
            <div className="flex items-center gap-2.5 sm:gap-3">
              {/* Desktop MegaMenu Toggle / Mobile Drawer Toggle */}
              <button
                type="button"
                onClick={() => {
                  if (window.innerWidth >= 1024) {
                    setMegaOpen((prev) => !prev);
                  } else {
                    setMobileMenuOpen(true);
                  }
                }}
                onMouseEnter={() => {
                  if (window.innerWidth >= 1024) setMegaOpen(true);
                }}
                aria-label="Open category menu"
                aria-expanded={megaOpen}
                className="p-1.5 -ml-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
              >
                <Menu className="w-6 h-6 text-white" />
              </button>

              {/* Original SVG Logo Mark + Wordmark */}
              <Link to="/" className="flex items-center gap-2 shrink-0 group">
                <svg
                  width="30"
                  height="30"
                  viewBox="0 0 36 36"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                  className="transition-transform group-hover:scale-105"
                >
                  <rect x="6" y="4" width="4" height="4" rx="1" fill="white" />
                  <rect x="12" y="2" width="3" height="3" rx="0.75" fill="white" opacity="0.85" />
                  <rect x="2" y="9" width="3" height="3" rx="0.75" fill="white" opacity="0.75" />
                  <path
                    d="M8 11H24C26.2091 11 28 12.7909 28 15V20.5C28 26.8 22.8 31.6 16.5 33.2L15.2 33.5C14.4 33.7 13.6 33.1 13.6 32.3V27.5H11C8.79086 27.5 7 25.7091 7 23.5V12C7 11.4477 7.44772 11 8 11Z"
                    fill="white"
                  />
                  <path d="M15 16L22 19.5L15 23V16Z" fill="#1B4289" />
                </svg>
                <span className="text-[22px] sm:text-[24px] font-bold tracking-tight leading-none text-white">
                  dukatech
                </span>
              </Link>
            </div>

            {/* Mobile right actions (Phone, Account, Cart) */}
            <div className="flex lg:hidden items-center gap-2">
              <button
                type="button"
                onClick={() => setCallbackModalOpen(true)}
                aria-label="Contact phone"
                className="p-2 rounded-lg hover:bg-white/10"
              >
                <Phone className="w-5 h-5" />
              </button>
              <Link
                to={isAuthenticated ? '/account' : '/login'}
                aria-label="My account"
                className="p-2 rounded-lg hover:bg-white/10"
              >
                <User className="w-5 h-5" />
              </Link>
              <button
                type="button"
                onClick={openCartDrawer}
                aria-label="Shopping cart"
                className="relative p-2 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <ShoppingCart className="w-5 h-5" />
                <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#AC2629] text-white text-[10px] font-bold flex items-center justify-center">
                  {itemCount}
                </span>
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="flex-1 max-w-2xl">
            <div className="hidden lg:block">
              <SearchBar />
            </div>
            <div className="lg:hidden">
              <SearchBar mobile />
            </div>
          </div>

          {/* Desktop Right Utilities */}
          <div className="hidden lg:flex items-center gap-4 shrink-0 ml-auto">
            {/* Phone Dropdown */}
            <div ref={phoneRef} className="relative">
              <button
                type="button"
                onClick={() => setPhoneDropdownOpen((o) => !o)}
                className="flex items-center gap-1.5 text-[13.5px] font-semibold hover:text-white/90 py-1.5 px-2 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
              >
                <Phone className="w-4 h-4 text-white/90" />
                <span>+254 700 123 456</span>
                <ChevronDown className="w-3.5 h-3.5 text-white/75" />
              </button>

              {phoneDropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-72 bg-white text-gray-900 rounded-xl shadow-2xl border border-gray-200 p-4 z-[80] animate-fade-slide">
                  <div className="space-y-1.5 text-[13px] pb-3 border-b border-gray-100">
                    <p className="font-bold text-gray-900 text-[14px]">+254 700 123 456</p>
                    <p className="text-gray-600">+254 711 987 654</p>
                    <p className="text-gray-500 text-[12px] pt-1">
                      Mon–Fri: 8:00 a.m – 5:30 p.m
                      <br />
                      Sat: 9:00 a.m – 2:30 p.m
                    </p>
                  </div>
                  <div className="py-3 border-b border-gray-100">
                    <button
                      type="button"
                      onClick={() => {
                        setPhoneDropdownOpen(false);
                        setCallbackModalOpen(true);
                      }}
                      className="w-full py-2 px-4 rounded-full bg-[#AC2629] hover:bg-[#8f1d20] text-white font-semibold text-[12.5px] transition-colors cursor-pointer"
                    >
                      Request a call
                    </button>
                  </div>
                  <div className="pt-3 text-[12px] text-gray-600 space-y-1">
                    <p>
                      <span className="font-semibold text-gray-800">E-mail:</span>{' '}
                      hello@dukatech-store.example
                    </p>
                    <p>
                      <span className="font-semibold text-gray-800">Address:</span>{' '}
                      Tech Hub Plaza M2, Kimathi Way, Nairobi
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Compare Button */}
            <button
              type="button"
              onClick={openCompareDrawer}
              title="Compare products"
              aria-label="Compare products"
              className="relative p-2 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            >
              <BarChart2 className="w-5 h-5" />
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#AC2629] text-white text-[10px] font-bold flex items-center justify-center">
                {compareCount}
              </span>
            </button>

            {/* Wishlist Button */}
            <button
              type="button"
              onClick={openWishlistDrawer}
              title="Wishlist"
              aria-label="Wishlist"
              className="relative p-2 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            >
              <Heart className="w-5 h-5" />
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#AC2629] text-white text-[10px] font-bold flex items-center justify-center">
                {wishlistCount}
              </span>
            </button>

            {/* Account Dropdown */}
            <div ref={accountRef} className="relative">
              <button
                type="button"
                onClick={() => setAccountDropdownOpen((o) => !o)}
                title="Account"
                aria-label="User account menu"
                className="flex items-center gap-1.5 p-2 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
              >
                <User className="w-5 h-5" />
                {isAuthenticated && (
                  <span className="text-[12.5px] font-medium max-w-[80px] truncate">
                    {user.firstName}
                  </span>
                )}
              </button>

              {accountDropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-56 bg-white text-gray-900 rounded-xl shadow-2xl border border-gray-200 py-2 z-[80] animate-fade-slide">
                  {isAuthenticated ? (
                    <>
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="text-[13px] font-bold text-gray-900 truncate">
                          {user.firstName} {user.lastName}
                        </p>
                        <p className="text-[11.5px] text-gray-500 truncate">{user.email}</p>
                      </div>
                      <Link
                        to="/account"
                        onClick={() => setAccountDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-[13px] text-gray-700 hover:bg-gray-50 hover:text-[#1B4289]"
                      >
                        <User className="w-4 h-4" />
                        My Account
                      </Link>
                      <Link
                        to="/account/orders"
                        onClick={() => setAccountDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-[13px] text-gray-700 hover:bg-gray-50 hover:text-[#1B4289]"
                      >
                        <Package className="w-4 h-4" />
                        My Orders
                      </Link>
                      <Link
                        to="/wishlist"
                        onClick={() => setAccountDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-[13px] text-gray-700 hover:bg-gray-50 hover:text-[#1B4289]"
                      >
                        <Heart className="w-4 h-4" />
                        Wishlist ({wishlistCount})
                      </Link>
                      <Link
                        to="/compare"
                        onClick={() => setAccountDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-[13px] text-gray-700 hover:bg-gray-50 hover:text-[#1B4289]"
                      >
                        <BarChart2 className="w-4 h-4" />
                        Comparison List ({compareCount})
                      </Link>
                      <div className="border-t border-gray-100 mt-1 pt-1">
                        <button
                          type="button"
                          onClick={async () => {
                            await logout();
                            setAccountDropdownOpen(false);
                            showToast({
                              title: 'Signed out',
                              message: 'You have been signed out of your account.',
                              type: 'info',
                            });
                            navigate('/');
                          }}
                          className="w-full flex items-center gap-2.5 px-4 py-2 text-[13px] text-[#AC2629] hover:bg-red-50 cursor-pointer"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="text-[12px] font-semibold text-gray-500">
                          Welcome to DukaTech
                        </p>
                      </div>
                      <Link
                        to="/login"
                        onClick={() => setAccountDropdownOpen(false)}
                        className="block px-4 py-2 text-[13px] font-semibold text-[#1B4289] hover:bg-gray-50"
                      >
                        Sign In
                      </Link>
                      <Link
                        to="/register"
                        onClick={() => setAccountDropdownOpen(false)}
                        className="block px-4 py-2 text-[13px] text-gray-700 hover:bg-gray-50"
                      >
                        Create Account
                      </Link>
                      <div className="border-t border-gray-100 my-1" />
                      <Link
                        to="/account"
                        onClick={() => setAccountDropdownOpen(false)}
                        className="block px-4 py-2 text-[13px] text-gray-700 hover:bg-gray-50"
                      >
                        My Account
                      </Link>
                      <Link
                        to="/wishlist"
                        onClick={() => setAccountDropdownOpen(false)}
                        className="block px-4 py-2 text-[13px] text-gray-700 hover:bg-gray-50"
                      >
                        Wishlist ({wishlistCount})
                      </Link>
                      <Link
                        to="/compare"
                        onClick={() => setAccountDropdownOpen(false)}
                        className="block px-4 py-2 text-[13px] text-gray-700 hover:bg-gray-50"
                      >
                        Comparison List ({compareCount})
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Shopping Cart Button */}
            <button
              type="button"
              onClick={openCartDrawer}
              title="Shopping Cart"
              aria-label="Open shopping cart"
              className="relative p-2 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            >
              <ShoppingCart className="w-5 h-5" />
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#AC2629] text-white text-[10px] font-bold flex items-center justify-center">
                {itemCount}
              </span>
            </button>
          </div>
        </div>

        {/* Desktop Category Navigation Strip (All 8 main categories with hover/click mega-menu) */}
        <nav
          aria-label="Main product categories"
          className="hidden lg:block bg-white text-gray-700 border-b border-gray-200"
        >
          <div className="dt-container flex items-center justify-between gap-2 h-9 overflow-x-auto no-scrollbar">
            {mainCategories.map((cat) => {
              const isSelected = megaOpen && currentMegaCat === cat.id;
              return (
                <Link
                  key={cat.id}
                  to={`/category/${cat.slug}`}
                  onMouseEnter={() => {
                    setActiveMegaCat(cat.id);
                    setMegaOpen(true);
                  }}
                  onClick={() => setMegaOpen(false)}
                  className={`text-[12.5px] font-medium whitespace-nowrap py-2 border-b-2 transition-colors ${
                    isSelected
                      ? 'border-[#AC2629] text-[#AC2629] font-semibold'
                      : 'border-transparent hover:text-[#1B4289] hover:border-[#1B4289]'
                  }`}
                >
                  {cat.name}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Desktop Mega Menu Dropdown */}
        {megaOpen && (
          <div className="hidden lg:block absolute left-0 right-0 top-full z-[70]">
            <div className="dt-container">
              <MegaMenu
                activeCategoryId={currentMegaCat}
                onSelectCategory={setActiveMegaCat}
                onClose={() => setMegaOpen(false)}
              />
            </div>
          </div>
        )}
      </header>

      <MobileMenuDrawer
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <RequestCallModal
        isOpen={callbackModalOpen}
        onClose={() => setCallbackModalOpen(false)}
      />
    </>
  );
}
