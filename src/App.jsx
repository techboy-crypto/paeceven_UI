import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { CompareProvider } from './context/CompareContext';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { StoreDataProvider } from './context/StoreDataContext';

import Header from './components/Header/Header';
import Footer from './components/Footer/Footer';
import CartDrawer from './components/CartDrawer/CartDrawer';
import WishlistDrawer from './components/WishlistDrawer/WishlistDrawer';
import CompareDrawer from './components/CompareDrawer/CompareDrawer';
import ToastContainer from './components/ToastContainer';
import BackToTop from './components/BackToTop';

import HomePage from './pages/Home/HomePage';
import CategoryPage from './pages/Category/CategoryPage';
import ProductDetailsPage from './pages/ProductDetails/ProductDetailsPage';
import CartPage from './pages/Cart/CartPage';
import CheckoutPage from './pages/Checkout/CheckoutPage';
import WishlistPage from './pages/Wishlist/WishlistPage';
import ComparePage from './pages/Compare/ComparePage';
import LoginPage from './pages/Login/LoginPage';
import RegisterPage from './pages/Register/RegisterPage';
import AccountPage from './pages/Account/AccountPage';
import BlogListPage from './pages/Blog/BlogListPage';
import BlogDetailPage from './pages/Blog/BlogDetailPage';
import InfoPage from './pages/Info/InfoPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <StoreDataProvider>
          <AuthProvider>
            <CartProvider>
              <WishlistProvider>
                <CompareProvider>
                  <ScrollToTop />
                  <div className="min-h-screen flex flex-col bg-white text-[#020817]">
                    <Header />
                    <div className="flex-1">
                      <Routes>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/products" element={<CategoryPage mode="catalog" />} />
                        <Route path="/category/:slug" element={<CategoryPage mode="category" />} />
                        <Route path="/search" element={<CategoryPage mode="search" />} />
                        <Route path="/product/:slug" element={<ProductDetailsPage />} />
                        <Route path="/cart" element={<CartPage />} />
                        <Route path="/checkout" element={<CheckoutPage />} />
                        <Route path="/wishlist" element={<WishlistPage />} />
                        <Route path="/compare" element={<ComparePage />} />
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/register" element={<RegisterPage />} />
                        <Route path="/account" element={<AccountPage />} />
                        <Route path="/account/:tab" element={<AccountPage />} />
                        <Route path="/blog" element={<BlogListPage />} />
                        <Route path="/blog/:slug" element={<BlogDetailPage />} />
                        <Route path="/contact" element={<InfoPage pageType="contact" />} />
                        <Route path="/info/:slug" element={<InfoPage />} />
                        <Route path="*" element={<HomePage />} />
                      </Routes>
                    </div>
                    <Footer />
                  </div>

                  {/* Global Drawers, Notifications & Back-to-top */}
                  <CartDrawer />
                  <WishlistDrawer />
                  <CompareDrawer />
                  <ToastContainer />
                  <BackToTop />
                </CompareProvider>
              </WishlistProvider>
            </CartProvider>
          </AuthProvider>
        </StoreDataProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
