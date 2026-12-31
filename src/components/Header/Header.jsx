import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart2,
  ChevronDown,
  Heart,
  LogOut,
  Menu,
  Package,
  Phone,
  ShoppingCart,
  Truck,
  User,
} from 'lucide-react';
import SearchBar from '../SearchBar/SearchBar';
import MegaMenu from '../MegaMenu/MegaMenu';
import MobileMenuDrawer from '../Navigation/MobileMenuDrawer';
import RequestCallModal from './RequestCallModal';
import PacevenLogo from '../Brand/PacevenLogo';
import { useStoreData } from '../../context/StoreDataContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useCompare } from '../../context/CompareContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function Header() {
  const {
    categories: mainCategories,
    contactInfo,
    contactLoading,
    contactError,
  } = useStoreData();
  const [megaOpen, setMegaOpen] = useState(false);
  const [activeMegaCat, setActiveMegaCat] = useState(null);
  const currentMegaCat = activeMegaCat || mainCategories[0]?.id;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [phoneDropdownOpen, setPhoneDropdownOpen] = useState(false);
  const [accountDropdownOpen, setAccountDropdownOpen] = useState(false);
  const [callbackModalOpen, setCallbackModalOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const phoneRef = useRef(null);
  const accountRef = useRef(null);
  const headerRef = useRef(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isHomePage = pathname === '/';

  const { itemCount, openDrawer: openCartDrawer } = useCart();
  const { wishlistCount, openDrawer: openWishlistDrawer } = useWishlist();
  const { compareCount, openDrawer: openCompareDrawer } = useCompare();
  const { isAuthenticated, user, logout } = useAuth();
  const { showToast } = useToast();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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

  const useTransparentHeroBar = isHomePage && !isScrolled && !megaOpen;

  return (
    <>
      {/* Top Announcement & Information Bar */}
      <div className="relative z-50 w-full bg-[#154377] text-white border-b border-white/10">
        <div className="dt-container h-9 sm:h-10 flex items-center justify-between gap-4 text-[12px] sm:text-[13px]">
          <div className="flex items-center gap-2 text-white font-normal truncate mx-auto lg:mx-0">
            <Truck className="w-4 h-4 shrink-0 text-white" />
            <span>Free Delivery on orders above Ksh 5,000</span>
          </div>

          <div className="hidden lg:flex items-center gap-5 text-[12px] text-white/90 shrink-0">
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
      </div>

      <header
        ref={headerRef}
        className={`sticky top-0 z-50 w-full text-white transition-colors duration-200 ${
          useTransparentHeroBar
            ? 'bg-[#06121F]/90 lg:bg-transparent'
            : 'bg-[#212121] shadow-[0_3px_12px_rgba(0,0,0,0.22)]'
        }`}
      >
        {/* Main Header Bar */}
        <div className="dt-container py-2.5 lg:py-0 lg:h-[68px] flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 lg:gap-5">
          <div className="flex items-center justify-between lg:justify-start gap-3 sm:gap-4 w-full lg:w-auto shrink-0">
            <div className="flex items-center gap-2.5 sm:gap-3">
              {/* Mobile Drawer Toggle */}
              <button
                type="button"
                onClick={() => {
                  if (window.innerWidth >= 1024) {
                    setMegaOpen((prev) => !prev);
                  } else {
                    setMobileMenuOpen(true);
                  }
                }}
                aria-label="Open category menu"
                aria-expanded={megaOpen}
                className="lg:hidden p-1.5 -ml-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
              >
                <Menu className="w-6 h-6 text-white" />
              </button>

              {/* Paceven SVG Logo Mark + Wordmark */}
              <Link to="/" aria-label="Paceven Home" className="flex items-center shrink-0 group">
                <PacevenLogo
                  variant="light"
                  size="md"
                  className="transition-transform group-hover:scale-[1.03]"
                />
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
                <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-gradient-to-b from-[#FF6900] to-[#FF4000] text-white text-[10px] font-bold flex items-center justify-center">
                  {itemCount}
                </span>
              </button>
            </div>
          </div>

          {/* Primary Desktop Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-5 xl:gap-6 text-[13.5px] xl:text-[14px] font-medium shrink-0"
          >
            <Link
              to="/products"
              className="text-white hover:text-[#FF4800] transition-colors whitespace-nowrap"
            >
              Shop
            </Link>
            <button
              type="button"
              onClick={() => setMegaOpen((prev) => !prev)}
              onMouseEnter={() => setMegaOpen(true)}
              aria-expanded={megaOpen}
              className={`flex items-center gap-1 transition-colors whitespace-nowrap cursor-pointer ${
                megaOpen ? 'text-[#FF4800]' : 'text-white hover:text-[#FF4800]'
              }`}
            >
              <span>Categories</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${megaOpen ? 'rotate-180' : ''}`}
              />
            </button>
            <Link
              to="/category/computing"
              className="text-white hover:text-[#FF4800] transition-colors whitespace-nowrap"
            >
              Computing
            </Link>
            <Link
              to="/products?sale=true"
              className="text-white hover:text-[#FF4800] transition-colors whitespace-nowrap"
            >
              Deals
            </Link>
            <Link
              to="/contact"
              className="text-white hover:text-[#FF4800] transition-colors whitespace-nowrap"
            >
              Support
            </Link>
          </nav>

          {/* Search Bar */}
          <div className="w-full lg:w-[250px] xl:w-[290px] shrink-0">
            <div className="hidden lg:block">
              <SearchBar />
            </div>
            <div className="lg:hidden">
              <SearchBar mobile />
            </div>
          </div>

          {/* Desktop Right Utilities */}
          <div className="hidden lg:flex items-center gap-1.5 xl:gap-2.5 shrink-0">
            {/* Phone Dropdown */}
            <div ref={phoneRef} className="relative">
              <button
                type="button"
                onClick={() => setPhoneDropdownOpen((o) => !o)}
                title={contactInfo?.phoneNumber || 'Contact phone'}
                aria-label="Phone and callback options"
                className="flex items-center gap-1 text-[13px] font-medium text-white hover:text-[#FF4800] py-2 px-2 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
              >
                <Phone className="w-4 h-4" />
                <span className="hidden 2xl:inline">
                  {contactLoading
                    ? 'Loading...'
                    : contactInfo?.phoneNumber || (contactError ? 'Unavailable' : 'Contact us')}
                </span>
              </button>

              {phoneDropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-72 bg-white text-gray-900 rounded-xl shadow-2xl border border-gray-200 p-4 z-[80] animate-fade-slide">
                  <div className="space-y-1.5 text-[13px] pb-3 border-b border-gray-100">
                    {contactLoading && !contactInfo ? (
                      <p className="text-gray-500 text-[13px]">Loading contact details...</p>
                    ) : contactError && !contactInfo ? (
                      <p className="text-gray-500 text-[13px]">Unable to load contact details.</p>
                    ) : (
                      <p className="font-bold text-gray-900 text-[14px]">
                        {contactInfo?.phoneNumber || 'Phone unavailable'}
                      </p>
                    )}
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
                      className="w-full py-2 px-4 rounded-full bg-[#FF4800] hover:bg-[#e03f00] text-white font-semibold text-[12.5px] transition-colors cursor-pointer"
                    >
                      Request a call
                    </button>
                  </div>
                  <div className="pt-3 text-[12px] text-gray-600 space-y-1">
                    <p>
                      <span className="font-semibold text-gray-800">E-mail:</span>{' '}
                      {contactLoading && !contactInfo
                        ? 'Loading...'
                        : contactInfo?.emailAddress || (contactError ? 'Unavailable' : 'Not available')}
                    </p>
                    <p>
                      <span className="font-semibold text-gray-800">Address:</span>{' '}
                      {contactLoading && !contactInfo
                        ? 'Loading...'
                        : contactInfo?.address || (contactError ? 'Unavailable' : 'Not available')}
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
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#EC5858] text-white text-[10px] font-bold flex items-center justify-center">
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
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#EC5858] text-white text-[10px] font-bold flex items-center justify-center">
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
                        className="flex items-center gap-2.5 px-4 py-2 text-[13px] text-gray-700 hover:bg-[#FFF0E8] hover:text-[#FF4800]"
                      >
                        <User className="w-4 h-4" />
                        My Account
                      </Link>
                      <Link
                        to="/account/orders"
                        onClick={() => setAccountDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-[13px] text-gray-700 hover:bg-[#FFF0E8] hover:text-[#FF4800]"
                      >
                        <Package className="w-4 h-4" />
                        My Orders
                      </Link>
                      <Link
                        to="/wishlist"
                        onClick={() => setAccountDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-[13px] text-gray-700 hover:bg-[#FFF0E8] hover:text-[#FF4800]"
                      >
                        <Heart className="w-4 h-4" />
                        Wishlist ({wishlistCount})
                      </Link>
                      <Link
                        to="/compare"
                        onClick={() => setAccountDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-[13px] text-gray-700 hover:bg-[#FFF0E8] hover:text-[#FF4800]"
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
                          className="w-full flex items-center gap-2.5 px-4 py-2 text-[13px] text-[#EC5858] hover:bg-red-50 cursor-pointer"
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
                          Welcome to Paceven
                        </p>
                      </div>
                      <Link
                        to="/login"
                        onClick={() => setAccountDropdownOpen(false)}
                        className="block px-4 py-2 text-[13px] font-semibold text-[#164571] hover:bg-[#FFF0E8] hover:text-[#FF4800]"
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
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-gradient-to-b from-[#FF6900] to-[#FF4000] text-white text-[10px] font-bold flex items-center justify-center">
                {itemCount}
              </span>
            </button>
          </div>
        </div>

        {/* Desktop Category Navigation Strip (shown on secondary pages; homepage uses primary Categories menu & Shop by Category) */}
        {!isHomePage && (
          <nav
            aria-label="Main product categories"
            className="hidden lg:block bg-[#212121] text-white border-t border-white/10"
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
                        ? 'border-[#FF4800] text-[#FF4800] font-semibold'
                        : 'border-transparent text-white/90 hover:text-[#FF4800] hover:border-[#FF4800]'
                    }`}
                  >
                    {cat.name}
                  </Link>
                );
              })}
            </div>
          </nav>
        )}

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
