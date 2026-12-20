import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  BarChart2,
  ChevronRight,
  CreditCard,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
} from 'lucide-react';
import { apiClient, extractApiError, unwrapData } from '../../api/client';
import { mapProductFromApi } from '../../api/mappers';
import { formatPrice, getDiscountPercent } from '../../utils/formatters';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useCompare } from '../../context/CompareContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import ProductCarousel from '../../components/ProductCarousel/ProductCarousel';
import QuickViewModal from '../../components/QuickView/QuickViewModal';

function mapReview(r) {
  return {
    id: r.id,
    author: r.author_name || 'Customer',
    rating: Number(r.rating) || 5,
    comment: r.comment || '',
    date: r.created_at
      ? new Date(r.created_at).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        })
      : 'Just now',
  };
}

export default function ProductDetailsPage() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [localReviews, setLocalReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [activeImage, setActiveImage] = useState('');
  const [qty, setQty] = useState(1);
  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [activeTab, setActiveTab] = useState('specs');
  const [reviewForm, setReviewForm] = useState({ author: '', rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1024 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)');
    const onChange = () => setIsMobileViewport(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { isInCompare, toggleCompare } = useCompare();
  const { isAuthenticated, user } = useAuth();
  const { showToast } = useToast();

  useEffect(() => {
    if (user && !reviewForm.author) {
      const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim();
      if (fullName) setReviewForm((f) => ({ ...f, author: fullName }));
    }
  }, [user]);

  useEffect(() => {
    let cancelled = false;
    async function loadProduct() {
      setIsLoading(true);
      setNotFound(false);
      setQty(1);
      setSelectedVariantId(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });

      try {
        const [prodRes, relatedRes, reviewsRes] = await Promise.all([
          apiClient.get(`/products/${slug}/`),
          apiClient.get(`/products/${slug}/related/`),
          apiClient.get(`/products/${slug}/reviews/`, { params: { page_size: 50 } }),
        ]);
        if (cancelled) return;

        const mapped = mapProductFromApi(unwrapData(prodRes));
        setProduct(mapped);
        const imgs = mapped?.gallery?.length ? mapped.gallery : [mapped?.image];
        setActiveImage(imgs[0] || '');
        if (mapped?.variants?.length > 0) {
          setSelectedVariantId(mapped.variants[0].id);
        }
        setRelatedProducts((unwrapData(relatedRes) || []).map(mapProductFromApi));
        setLocalReviews((unwrapData(reviewsRes)?.items || []).map(mapReview));
      } catch (err) {
        if (!cancelled) {
          setProduct(null);
          if (err?.response?.status === 404) setNotFound(true);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    if (slug) loadProduct();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const gallery = useMemo(() => {
    if (!product) return [];
    return product.gallery?.length ? product.gallery : [product.image];
  }, [product]);

  if (isLoading) {
    return (
      <main className="dt-container py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-pulse">
          <div className="aspect-square rounded-2xl bg-gray-100" />
          <div className="space-y-4">
            <div className="h-7 bg-gray-100 rounded w-3/4" />
            <div className="h-4 bg-gray-100 rounded w-1/2" />
            <div className="h-24 bg-gray-100 rounded" />
          </div>
          <div className="h-72 bg-gray-100 rounded-2xl" />
        </div>
      </main>
    );
  }

  if (notFound || !product) {
    return (
      <main className="dt-container py-16 text-center">
        <h1 className="text-[24px] font-extrabold text-gray-900 mb-2">
          Product not found
        </h1>
        <p className="text-[14px] text-gray-500 mb-6">
          This product may have been discontinued or moved.
        </p>
        <Link
          to="/products"
          className="px-6 py-2.5 rounded-full bg-[#1B4289] text-white text-[13.5px] font-semibold"
        >
          Browse All Products
        </Link>
      </main>
    );
  }

  const activeVariant =
    product.variants?.find((v) => v.id === selectedVariantId) || null;
  const displayPrice = activeVariant
    ? Number(activeVariant.effective_price) || product.price
    : product.price;
  const discount = getDiscountPercent(displayPrice, product.previousPrice);
  const inWishlist = isInWishlist(product.id);
  const inCompare = isInCompare(product.id);

  const handleAddToCart = async () => {
    const res = await addToCart(product, qty, true, selectedVariantId);
    if (res?.ok) {
      showToast({
        title: 'Added to cart',
        message: `${qty} × "${product.name}" has been added to your cart.`,
        actionLabel: 'View cart',
        actionTo: '/cart',
      });
    }
  };

  const handleBuyNow = async () => {
    const res = await addToCart(product, qty, false, selectedVariantId);
    if (res?.ok) {
      navigate('/checkout');
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast({
        title: 'Sign in required',
        message: 'Please sign in to submit a verified product review.',
        type: 'info',
        actionLabel: 'Sign in',
        actionTo: '/login',
      });
      navigate('/login');
      return;
    }
    if (!reviewForm.comment.trim()) return;

    setSubmittingReview(true);
    try {
      const res = await apiClient.post(`/products/${product.slug}/reviews/`, {
        author_name: reviewForm.author.trim(),
        rating: Number(reviewForm.rating),
        comment: reviewForm.comment.trim(),
      });
      const created = mapReview(unwrapData(res));
      setLocalReviews((prev) => [created, ...prev]);
      setReviewForm((f) => ({ ...f, rating: 5, comment: '' }));

      const prodRes = await apiClient.get(`/products/${product.slug}/`);
      setProduct(mapProductFromApi(unwrapData(prodRes)));

      showToast({
        title: 'Review submitted',
        message: 'Thank you for sharing feedback on this product.',
      });
    } catch (err) {
      const { message } = extractApiError(err, 'Could not submit review.');
      showToast({ title: 'Review error', message, type: 'error' });
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <main className="dt-container py-6 pb-24 lg:pb-10">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[12.5px] text-gray-500 flex-wrap mb-5">
        <Link to="/" className="hover:text-[#1B4289]">
          Home
        </Link>
        {product.category && (
          <>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link to={`/category/${product.category}`} className="hover:text-[#1B4289]">
              {product.categoryName}
            </Link>
          </>
        )}
        {product.subcategory && (
          <>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link to={`/category/${product.subcategory}`} className="hover:text-[#1B4289]">
              {product.subcategoryName}
            </Link>
          </>
        )}
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-gray-800 font-medium truncate max-w-[320px]">
          {product.name}
        </span>
      </nav>

      {/* 3-Column Above-the-Fold Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-[1.05fr_1.1fr_340px] gap-6 xl:gap-8 items-start">
        {/* Column 1: Image Gallery */}
        <div>
          <div className="relative aspect-square rounded-2xl border border-gray-200 bg-white p-6 flex items-center justify-center overflow-hidden">
            <img
              src={activeImage || product.image}
              alt={product.name}
              className="w-full h-full object-contain"
            />
            {discount > 0 && (
              <span className="absolute top-3.5 left-3.5 bg-[#AC2629] text-white text-[12px] font-bold px-2.5 py-1 rounded">
                -{discount}%
              </span>
            )}
            {product.isNew && (
              <span className="absolute top-3.5 right-3.5 bg-[#22C55E] text-white text-[12px] font-bold px-2.5 py-1 rounded">
                New
              </span>
            )}
          </div>

          {gallery.length > 1 && (
            <div className="flex items-center gap-3 mt-3 overflow-x-auto pb-1">
              {gallery.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveImage(img)}
                  className={`w-20 h-20 rounded-xl border p-1.5 bg-white shrink-0 transition-all cursor-pointer ${
                    activeImage === img
                      ? 'border-[#AC2629] ring-1 ring-[#AC2629]'
                      : 'border-gray-200 hover:border-gray-400'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Column 2: Product Core Specs & Details */}
        <div className="min-w-0">
          <h1 className="text-[22px] sm:text-[26px] font-bold text-gray-900 leading-snug mb-2.5">
            {product.name}
          </h1>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] mb-4 pb-3 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span className="font-semibold text-gray-900">
                  {product.rating.toFixed(1)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('reviews')}
                className="text-[#AC2629] hover:underline cursor-pointer"
              >
                {localReviews.length} {localReviews.length === 1 ? 'review' : 'reviews'}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('reviews')}
                className="text-gray-500 hover:text-[#1B4289] underline cursor-pointer"
              >
                Write a review
              </button>
            </div>
            <span className="text-gray-400 font-medium">
              SKU: {activeVariant?.sku || product.sku}
            </span>
          </div>

          <p className="text-[13.5px] text-gray-600 leading-relaxed mb-4">
            {product.shortDescription}
          </p>

          {product.variants?.length > 0 && (
            <div className="mb-4">
              <p className="text-[12.5px] font-semibold text-gray-700 mb-2">
                Configuration / Variant
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantId(variant.id)}
                    className={`px-3 py-1.5 rounded-lg border text-[12.5px] font-medium cursor-pointer transition-colors ${
                      selectedVariantId === variant.id
                        ? 'border-[#1B4289] bg-[#1B4289]/10 text-[#1B4289] font-semibold'
                        : 'border-gray-200 text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    {variant.variant_name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.highlights && product.highlights.length > 0 && (
            <ul className="space-y-1.5 text-[13.5px] text-gray-800 mb-5">
              {product.highlights.map((item) => {
                const [boldPrefix, ...rest] = item.split(':');
                return (
                  <li key={item}>
                    {rest.length > 0 ? (
                      <>
                        <strong className="font-semibold">{boldPrefix}:</strong>
                        {rest.join(':')}
                      </>
                    ) : (
                      item
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          {/* Dotted-leader key specs */}
          <div className="space-y-2.5 pt-2">
            {Object.entries(product.specs || {})
              .slice(0, 6)
              .map(([key, val]) => (
                <div key={key} className="dt-spec-row">
                  <span className="text-gray-500 shrink-0">{key}</span>
                  <span className="dt-spec-dots" />
                  <span className="font-medium text-gray-900 text-right">{val}</span>
                </div>
              ))}
          </div>
        </div>

        {/* Column 3: Elevated White Buy Box + Delivery / Payment Info */}
        <div className="space-y-5">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-[0_6px_28px_rgba(2,8,23,0.08)]">
            <div className="flex items-start justify-between gap-3 mb-2">
              <div>
                <div className="text-[24px] font-extrabold text-[#FF4800] leading-tight">
                  {formatPrice(displayPrice)}
                </div>
                {discount > 0 && (
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[13px] text-gray-400 line-through">
                      {formatPrice(product.previousPrice)}
                    </span>
                    <span className="text-[11.5px] font-bold text-[#AC2629] bg-[#AC2629]/10 px-2 py-0.5 rounded">
                      Save {discount}%
                    </span>
                  </div>
                )}
              </div>
              <span className="text-[14px] font-extrabold tracking-wider uppercase text-gray-700 border border-gray-200 rounded-md px-2.5 py-1 bg-gray-50">
                {product.brand}
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-[13px] font-medium text-emerald-700 mb-4">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>{product.stockStatus || 'In stock'}</span>
            </div>

            {/* Qty + Add to Cart */}
            <div className="flex items-center gap-2.5 mb-3">
              <div className="inline-flex items-center border border-gray-200 rounded-full h-11 px-1">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-gray-600 hover:bg-gray-100 cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-8 text-center text-[14px] font-semibold">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-gray-600 hover:bg-gray-100 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                className="flex-1 h-11 rounded-full bg-gradient-to-b from-[#FF7900] to-[#FF4000] hover:from-[#E64000] hover:to-[#E64000] border border-[#FF4800] text-white font-semibold text-[14px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                Add to cart
              </button>
            </div>

            <button
              type="button"
              onClick={handleBuyNow}
              className="w-full h-10 rounded-full border border-[#AC2629] text-[#AC2629] hover:bg-[#AC2629] hover:text-white font-semibold text-[13.5px] transition-colors mb-4 cursor-pointer"
            >
              Buy now with 1-click
            </button>

            <div className="flex items-center gap-5 pt-2 border-t border-gray-100 text-[13px] text-gray-600">
              <button
                type="button"
                onClick={async () => {
                  const added = await toggleWishlist(product);
                  showToast({
                    title: added ? 'Added to wishlist' : 'Removed from wishlist',
                    message: product.name,
                    actionLabel: 'View wishlist',
                    actionTo: '/wishlist',
                  });
                }}
                className={`flex items-center gap-1.5 hover:text-[#AC2629] cursor-pointer ${
                  inWishlist ? 'text-[#AC2629] font-semibold' : ''
                }`}
              >
                <Heart className={`w-4 h-4 ${inWishlist ? 'fill-[#AC2629]' : ''}`} />
                Wishlist
              </button>
              <button
                type="button"
                onClick={() => {
                  const res = toggleCompare(product);
                  if (res.limitReached) {
                    showToast({
                      title: 'Compare limit reached',
                      message: 'Maximum 4 items allowed in comparison.',
                      type: 'error',
                    });
                    return;
                  }
                  showToast({
                    title: res.added ? 'Added to compare' : 'Removed from compare',
                    message: product.name,
                    actionLabel: 'Compare list',
                    actionTo: '/compare',
                  });
                }}
                className={`flex items-center gap-1.5 hover:text-[#1B4289] cursor-pointer ${
                  inCompare ? 'text-[#1B4289] font-semibold' : ''
                }`}
              >
                <BarChart2 className="w-4 h-4" />
                Compare
              </button>
            </div>
          </div>

          {/* 3 Info Blocks below Buy Box */}
          <div className="space-y-4 px-1">
            <div className="flex items-start gap-3">
              <Truck className="w-5 h-5 text-[#AC2629] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-[13.5px] font-bold text-gray-900">Delivery</h3>
                <p className="text-[12.5px] text-gray-500 leading-relaxed">
                  Fast courier delivery nationwide. Pickup available at Tech Hub Plaza M2.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CreditCard className="w-5 h-5 text-[#AC2629] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-[13.5px] font-bold text-gray-900">
                  Payment options
                </h3>
                <p className="text-[12.5px] text-gray-500 leading-relaxed">
                  M-Pesa, Visa, Mastercard, and cash on delivery options available at checkout.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#AC2629] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-[13.5px] font-bold text-gray-900">
                  Warranty and returns
                </h3>
                <p className="text-[12.5px] text-gray-500 leading-relaxed">
                  1-Year Manufacturer warranty. Unopened returns accepted within 7 days.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Product Information Tabs: Specs, Description, Reviews */}
      <section className="mt-12 border-t border-gray-200 pt-6">
        <div className="flex items-center gap-6 border-b border-gray-200 mb-6 overflow-x-auto">
          {[
            { id: 'specs', label: 'Features & Specifications' },
            { id: 'description', label: 'Description' },
            { id: 'reviews', label: `Reviews (${localReviews.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 text-[14.5px] font-semibold border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'border-[#AC2629] text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'specs' && (
          <div className="rounded-xl border border-gray-200 overflow-hidden">
            <table className="w-full text-left border-collapse text-[13.5px]">
              <tbody>
                <tr className="bg-gray-50/80 border-b border-gray-100">
                  <th className="py-3 px-4 font-semibold text-gray-600 w-1/3">Brand</th>
                  <td className="py-3 px-4 text-gray-900 font-medium">{product.brand}</td>
                </tr>
                <tr className="bg-white border-b border-gray-100">
                  <th className="py-3 px-4 font-semibold text-gray-600">SKU</th>
                  <td className="py-3 px-4 text-gray-900">{activeVariant?.sku || product.sku}</td>
                </tr>
                {Object.entries(product.specs || {}).map(([key, val], idx) => (
                  <tr
                    key={key}
                    className={`${
                      idx % 2 === 0 ? 'bg-gray-50/80' : 'bg-white'
                    } border-b border-gray-100 last:border-b-0`}
                  >
                    <th className="py-3 px-4 font-semibold text-gray-600">{key}</th>
                    <td className="py-3 px-4 text-gray-900">{val}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'description' && (
          <div className="prose max-w-3xl text-[14.5px] text-gray-700 leading-relaxed space-y-3">
            <p>{product.fullDescription || product.shortDescription}</p>
            <p>
              Every unit ships factory-sealed with official local warranty support and technical assistance from our Nairobi engineering team.
            </p>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8">
            <div className="space-y-4">
              {localReviews.length === 0 ? (
                <p className="text-[14px] text-gray-500">
                  No customer reviews yet. Be the first to review this product.
                </p>
              ) : (
                localReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-xl border border-gray-200 bg-white p-4"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-bold text-[14px] text-gray-900">
                        {rev.author}
                      </span>
                      <span className="text-[12px] text-gray-400">{rev.date}</span>
                    </div>
                    <div className="flex items-center gap-0.5 mb-2">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < rev.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-gray-200'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-[13.5px] text-gray-600">{rev.comment}</p>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleSubmitReview}
              className="rounded-xl border border-gray-200 bg-gray-50 p-5 space-y-3 h-fit"
            >
              <h3 className="text-[15px] font-bold text-gray-900">Write a Review</h3>
              {!isAuthenticated && (
                <p className="text-[12px] text-gray-600">
                  <Link to="/login" className="text-[#1B4289] font-semibold underline">
                    Sign in
                  </Link>{' '}
                  to publish a verified review.
                </p>
              )}
              <div>
                <label className="block text-[12.5px] font-medium text-gray-700 mb-1">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  value={reviewForm.author}
                  onChange={(e) =>
                    setReviewForm((f) => ({ ...f, author: e.target.value }))
                  }
                  placeholder="Enter your name"
                  className="w-full h-9 px-3 rounded-lg border border-gray-300 bg-white text-[13px] outline-none focus:border-[#1B4289]"
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-gray-700 mb-1">
                  Rating
                </label>
                <select
                  value={reviewForm.rating}
                  onChange={(e) =>
                    setReviewForm((f) => ({ ...f, rating: Number(e.target.value) }))
                  }
                  className="w-full h-9 px-3 rounded-lg border border-gray-300 bg-white text-[13px] outline-none"
                >
                  <option value={5}>5 Stars — Excellent</option>
                  <option value={4}>4 Stars — Very Good</option>
                  <option value={3}>3 Stars — Average</option>
                  <option value={2}>2 Stars — Fair</option>
                  <option value={1}>1 Star — Poor</option>
                </select>
              </div>
              <div>
                <label className="block text-[12.5px] font-medium text-gray-700 mb-1">
                  Review
                </label>
                <textarea
                  rows={3}
                  required
                  value={reviewForm.comment}
                  onChange={(e) =>
                    setReviewForm((f) => ({ ...f, comment: e.target.value }))
                  }
                  placeholder="Share your experience with build quality and performance..."
                  className="w-full p-3 rounded-lg border border-gray-300 bg-white text-[13px] outline-none focus:border-[#1B4289]"
                />
              </div>
              <button
                type="submit"
                disabled={submittingReview}
                className="w-full h-10 rounded-full bg-[#1B4289] hover:bg-[#14336b] disabled:opacity-60 text-white font-semibold text-[13px] cursor-pointer"
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>
        )}
      </section>

      {/* Related Products Carousel */}
      <div className="mt-8 border-t border-gray-200 pt-4">
        <ProductCarousel
          titlePrimary="You may also"
          titleAccent="be interested"
          products={relatedProducts}
          onQuickView={setQuickViewProduct}
        />
      </div>

      {/* Mobile Sticky Bottom Add-to-Cart Bar */}
      {isMobileViewport && (
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 px-3 py-2.5 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={product.image}
              alt={product.name}
              className="w-10 h-10 rounded border border-gray-200 object-contain shrink-0 bg-white"
            />
            <div className="min-w-0">
              <p className="text-[12px] font-medium text-gray-700 truncate">
                {product.name}
              </p>
              <p className="text-[14px] font-extrabold text-[#FF4800]">
                {formatPrice(displayPrice)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleAddToCart}
            className="px-4 h-10 rounded-full bg-gradient-to-b from-[#FF7900] to-[#FF4000] hover:from-[#E64000] hover:to-[#E64000] border border-[#FF4800] text-white font-semibold text-[13px] flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4" />
            Add to cart
          </button>
        </div>
      )}

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </main>
  );
}
