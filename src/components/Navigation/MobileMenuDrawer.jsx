import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart2,
  ChevronLeft,
  ChevronRight,
  Heart,
  LayoutGrid,
  Phone,
  User,
  X,
} from 'lucide-react';
import { useStoreData } from '../../context/StoreDataContext';
import { useWishlist } from '../../context/WishlistContext';
import { useCompare } from '../../context/CompareContext';
import { useAuth } from '../../context/AuthContext';

export default function MobileMenuDrawer({ isOpen, onClose }) {
  const {
    categories: mainCategories,
    contactInfo,
    contactLoading,
    contactError,
  } = useStoreData();
  const [selectedCategory, setSelectedCategory] = useState(null);
  const { wishlistCount } = useWishlist();
  const { compareCount } = useCompare();
  const { isAuthenticated, user } = useAuth();

  if (!isOpen) return null;

  const handleClose = () => {
    setSelectedCategory(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[110] flex">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
        onClick={handleClose}
      />

      <aside
        aria-label="Mobile Navigation"
        className="relative z-10 w-full max-w-[350px] bg-white h-full shadow-2xl flex flex-col overflow-hidden animate-fade-slide"
      >
        {!selectedCategory ? (
          <>
            {/* Top Main Header */}
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-gray-200 bg-white">
              <span className="text-[16px] font-bold text-gray-900">
                Shop by Category
              </span>
              <div className="flex items-center gap-3">
                <Link
                  to="/products"
                  onClick={handleClose}
                  className="text-[13px] font-semibold text-gray-700 hover:text-[#1B4289]"
                >
                  See All
                </Link>
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Close navigation menu"
                  className="p-1 text-gray-500 hover:text-gray-900 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              <div className="divide-y divide-gray-100">
                {mainCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-gray-50 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-3 text-[14px] font-semibold text-gray-800">
                      <LayoutGrid className="w-4 h-4 text-gray-400" />
                      {cat.name}
                    </span>
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  </button>
                ))}
              </div>

              {/* Account & Services Section matching step_63_shot_5 */}
              <div className="border-t border-gray-200 mt-2 pt-4 px-4 pb-8 space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">
                  Account &amp; Services
                </p>

                <Link
                  to="/info/delivery"
                  onClick={handleClose}
                  className="block py-2 text-[14px] font-medium text-gray-700 hover:text-[#1B4289]"
                >
                  Delivery and payment
                </Link>
                <Link
                  to="/info/returns"
                  onClick={handleClose}
                  className="block py-2 text-[14px] font-medium text-gray-700 hover:text-[#1B4289]"
                >
                  Returns
                </Link>
                <Link
                  to="/info/stores"
                  onClick={handleClose}
                  className="block py-2 text-[14px] font-medium text-gray-700 hover:text-[#1B4289]"
                >
                  Store locator
                </Link>
                <Link
                  to="/contact"
                  onClick={handleClose}
                  className="block py-2 text-[14px] font-medium text-gray-700 hover:text-[#1B4289]"
                >
                  Contacts
                </Link>
                <Link
                  to="/blog"
                  onClick={handleClose}
                  className="block py-2 text-[14px] font-medium text-gray-700 hover:text-[#1B4289]"
                >
                  Blog &amp; Guides
                </Link>

                <div className="pt-2 border-t border-gray-100 mt-2 space-y-1">
                  <Link
                    to="/compare"
                    onClick={handleClose}
                    className="flex items-center justify-between py-2.5 text-[14px] font-medium text-gray-800"
                  >
                    <span className="flex items-center gap-2.5">
                      <BarChart2 className="w-4 h-4 text-gray-500" />
                      Compare products
                    </span>
                    <span className="w-5 h-5 rounded-full bg-[#AC2629] text-white text-[11px] font-bold flex items-center justify-center">
                      {compareCount}
                    </span>
                  </Link>

                  <Link
                    to="/wishlist"
                    onClick={handleClose}
                    className="flex items-center justify-between py-2.5 text-[14px] font-medium text-gray-800"
                  >
                    <span className="flex items-center gap-2.5">
                      <Heart className="w-4 h-4 text-gray-500" />
                      Wishlist
                    </span>
                    <span className="w-5 h-5 rounded-full bg-[#AC2629] text-white text-[11px] font-bold flex items-center justify-center">
                      {wishlistCount}
                    </span>
                  </Link>

                  <Link
                    to={isAuthenticated ? '/account' : '/login'}
                    onClick={handleClose}
                    className="flex items-center gap-2.5 py-2.5 text-[14px] font-medium text-gray-800"
                  >
                    <User className="w-4 h-4 text-gray-500" />
                    {isAuthenticated ? `${user.firstName} (Account)` : 'Account / Sign in'}
                  </Link>

                  <div className="flex items-center gap-2.5 py-2.5 text-[13.5px] font-semibold text-[#1B4289]">
                    <Phone className="w-4 h-4" />
                    <span>
                      {contactLoading
                        ? 'Loading...'
                        : contactInfo?.phoneNumber || (contactError ? 'Unavailable' : 'Not available')}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          /* Drill-down Submenu Panel matching step_69_shot_1 */
          <>
            <div className="bg-[#0d234d] text-white px-4 py-4">
              <div className="flex items-center justify-between mb-4">
                <button
                  type="button"
                  onClick={() => setSelectedCategory(null)}
                  className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-white/90 hover:text-white cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Main Menu
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Close menu"
                  className="p-1 text-white/80 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <h2 className="text-[20px] font-bold leading-tight">
                {selectedCategory.name}
              </h2>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-gray-100">
              <Link
                to={`/category/${selectedCategory.slug}`}
                onClick={handleClose}
                className="flex items-center justify-between px-4 py-3.5 text-[14px] font-bold text-[#1B4289] hover:bg-gray-50"
              >
                <span>View all {selectedCategory.name}</span>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </Link>

              {selectedCategory.subcategories.map((sub) => (
                <div key={sub.slug} className="px-4 py-3">
                  <Link
                    to={`/category/${sub.slug}`}
                    onClick={handleClose}
                    className="flex items-center justify-between text-[14px] font-medium text-gray-800 hover:text-[#1B4289]"
                  >
                    <span className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-md bg-gray-100 flex items-center justify-center text-gray-400 shrink-0">
                        <LayoutGrid className="w-4 h-4" />
                      </span>
                      <span>{sub.name}</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                  </Link>
                  {sub.items && sub.items.length > 0 && (
                    <div className="pl-11 pt-1.5 space-y-1">
                      {sub.items.map((leaf) => (
                        <Link
                          key={leaf.slug}
                          to={`/category/${leaf.slug}`}
                          onClick={handleClose}
                          className="block py-1 text-[13px] text-gray-500 hover:text-[#AC2629]"
                        >
                          {leaf.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
