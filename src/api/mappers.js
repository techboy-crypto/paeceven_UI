import { resolveMediaUrl } from './client';

export function formatStockLabel(stockStatus) {
  switch (String(stockStatus || '').toLowerCase()) {
    case 'in_stock':
      return 'In stock';
    case 'low_stock':
      return 'Low stock';
    case 'out_of_stock':
      return 'Out of stock';
    default:
      return stockStatus || 'In stock';
  }
}

export function mapProductFromApi(p) {
  if (!p) return null;
  const price = Number(p.price) || 0;
  const previousPrice =
    p.previous_price !== null && p.previous_price !== undefined
      ? Number(p.previous_price)
      : null;

  const rawGallery = Array.isArray(p.gallery)
    ? p.gallery
    : Array.isArray(p.images)
    ? p.images.map((img) => img.image).filter(Boolean)
    : [];

  const gallery = rawGallery.map(resolveMediaUrl).filter(Boolean);
  const primaryImage =
    resolveMediaUrl(p.image) || gallery[0] || '/images/prod-laptop-dell.jpg';

  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    brand: p.brand || '',
    brandSlug: p.brand_slug || '',
    model: p.model_number || p.model || '',
    sku: p.sku || '',
    category: p.category || '',
    categoryName: p.category_name || '',
    subcategory: p.subcategory || '',
    subcategoryName: p.subcategory_name || '',
    leafCategory: p.leaf_category || '',
    price,
    previousPrice,
    discountPercent: p.discount_percent ?? 0,
    image: primaryImage,
    gallery: gallery.length > 0 ? gallery : [primaryImage],
    stockStatus: formatStockLabel(p.stock_status),
    rawStockStatus: p.stock_status || 'in_stock',
    availableQuantity: p.available_quantity ?? 0,
    isNew: Boolean(p.is_new),
    isPopular: Boolean(p.is_popular),
    isBestseller: Boolean(p.is_bestseller),
    rating: Number(p.rating) || 0,
    reviewCount: Number(p.review_count) || 0,
    shortDescription: p.short_description || '',
    fullDescription: p.full_description || '',
    specs: p.specs || {},
    highlights: Array.isArray(p.highlights) ? p.highlights : [],
    variants: Array.isArray(p.variants) ? p.variants : [],
    breadcrumbs: Array.isArray(p.breadcrumbs) ? p.breadcrumbs : [],
    compareSpecs: p.compare_specs || null,
  };
}

export function mapCategoryTreeNode(node) {
  if (!node) return null;
  const children = Array.isArray(node.children) ? node.children : [];
  return {
    id: node.id,
    name: node.name,
    slug: node.slug,
    description: node.description || '',
    image: resolveMediaUrl(node.image),
    subcategories: children.map((sub) => ({
      id: sub.id,
      name: sub.name,
      slug: sub.slug,
      items: Array.isArray(sub.children)
        ? sub.children.map((leaf) => ({
            id: leaf.id,
            name: leaf.name,
            slug: leaf.slug,
          }))
        : [],
    })),
  };
}

export function mapShortcutCategory(cat) {
  if (!cat) return null;
  return {
    id: cat.id,
    name: cat.name,
    label: cat.shortcut_label || cat.name,
    slug: cat.slug,
    image: resolveMediaUrl(cat.image),
    gradient: cat.gradient_css || '',
  };
}

export function mapBannerFromApi(b) {
  if (!b) return null;
  return {
    id: b.id,
    placement: b.placement,
    slotKey: b.slot_key || '',
    eyebrow: b.eyebrow || '',
    title: b.title || '',
    subtitle: b.subtitle || '',
    specs: Array.isArray(b.specs) ? b.specs : [],
    price: b.price !== null && b.price !== undefined ? Number(b.price) : null,
    previousPrice:
      b.previous_price !== null && b.previous_price !== undefined
        ? Number(b.previous_price)
        : null,
    discountText: b.discount_text || '',
    ctaLabel: b.cta_label || 'Shop Now',
    ctaUrl: b.cta_url || '/products',
    image: resolveMediaUrl(b.image),
    imageAlt: b.image_alt || b.title || '',
    layout: b.layout || '',
    theme: b.theme || '',
  };
}

export function mapCartFromApi(cart) {
  if (!cart) {
    return {
      items: [],
      itemCount: 0,
      subtotal: 0,
      coupon: null,
      discountAmount: 0,
      totalAfterDiscount: 0,
    };
  }
  return {
    id: cart.id,
    sessionToken: cart.session_token || null,
    items: (cart.items || []).map((item) => ({
      id: item.product_id,
      cartItemId: item.id,
      productId: item.product_id,
      variantId: item.variant_id || null,
      variantName: item.variant_name || null,
      slug: item.slug,
      name: item.name,
      brand: item.brand,
      model: item.model_number || '',
      sku: item.sku,
      price: Number(item.unit_price) || 0,
      previousPrice:
        item.previous_price !== null && item.previous_price !== undefined
          ? Number(item.previous_price)
          : null,
      quantity: item.quantity,
      lineTotal: Number(item.line_total) || 0,
      image: resolveMediaUrl(item.image) || '/images/prod-laptop-dell.jpg',
      stockStatus: formatStockLabel(item.stock_status),
      availableQuantity: item.available_quantity ?? 0,
    })),
    itemCount: cart.item_count ?? 0,
    subtotal: Number(cart.subtotal) || 0,
    coupon: cart.coupon
      ? {
          code: cart.coupon.code,
          type: cart.coupon.discount_type,
          value: Number(cart.coupon.value) || 0,
          label: cart.coupon.label || cart.coupon.code,
        }
      : null,
    discountAmount: Number(cart.discount_amount) || 0,
    totalAfterDiscount: Number(cart.total_after_discount) || 0,
  };
}

export function mapAddressFromApi(addr) {
  if (!addr) return null;
  return {
    id: addr.id,
    label: addr.label,
    fullName: addr.full_name,
    phone: addr.phone,
    street: addr.street,
    city: addr.city,
    country: addr.country || 'Kenya',
    postalCode: addr.postal_code || '',
    isDefault: Boolean(addr.is_default),
  };
}

export function mapOrderFromApi(order) {
  if (!order) return null;
  const addrSnap = order.shipping_address_snapshot || {};
  const formattedAddress =
    addrSnap.formatted ||
    [addrSnap.street, addrSnap.city, addrSnap.country].filter(Boolean).join(', ');
  const dateText = order.created_at
    ? new Date(order.created_at).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '';
  const statusLabel = order.status
    ? order.status.charAt(0).toUpperCase() + order.status.slice(1)
    : 'Pending';

  return {
    id: order.order_number,
    uuid: order.id,
    orderNumber: order.order_number,
    date: dateText,
    status: statusLabel,
    rawStatus: order.status,
    paymentMethod: order.shipping_method_label || 'Standard Delivery',
    shippingMethodLabel: order.shipping_method_label || '',
    subtotal: Number(order.subtotal) || 0,
    discountAmount: Number(order.discount_amount) || 0,
    shippingCost: Number(order.shipping_cost) || 0,
    total: Number(order.total) || 0,
    couponCode: order.coupon_code || '',
    shippingAddress: formattedAddress,
    shippingAddressSnapshot: addrSnap,
    items: (order.items || []).map((item) => ({
      id: item.product_id || item.id,
      name: item.product_name_snapshot,
      sku: item.sku_snapshot,
      brand: item.brand_snapshot,
      price: Number(item.unit_price) || 0,
      quantity: item.quantity,
      lineTotal: Number(item.line_total) || 0,
      image: resolveMediaUrl(item.image_url_snapshot) || '/images/prod-laptop-dell.jpg',
    })),
  };
}

export function mapUserFromApi(u) {
  if (!u) return null;
  return {
    id: u.id,
    email: u.email,
    firstName: u.first_name || '',
    lastName: u.last_name || '',
    phone: u.phone || '',
    company: u.company || '',
    isEmailVerified: Boolean(u.is_email_verified),
    isStaff: Boolean(u.is_staff),
  };
}

export function mapBlogPostFromApi(post) {
  if (!post) return null;
  const dateText = post.published_at
    ? new Date(post.published_at).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '';
  return {
    id: post.id,
    slug: post.slug,
    title: post.title,
    shortTitle: post.short_title || post.title,
    category: post.category || '',
    categorySlug: post.category_slug || '',
    date: dateText,
    readTime: post.read_time || '5 min read',
    author: post.author_name || 'Paceven Hardware Lab',
    image: resolveMediaUrl(post.featured_image) || '/images/blog-routers.jpg',
    excerpt: post.excerpt || '',
    featured: Boolean(post.is_featured),
    tags: Array.isArray(post.tags) ? post.tags : [],
    content: Array.isArray(post.content_blocks) ? post.content_blocks : [],
    relatedPosts: Array.isArray(post.related_posts)
      ? post.related_posts.map(mapBlogPostFromApi)
      : [],
  };
}

export function mapContactInfoFromApi(data) {
  if (!data) return null;
  return {
    id: data.id || null,
    address: typeof data.address === 'string' ? data.address.trim() : '',
    phoneNumber: typeof data.phone_number === 'string' ? data.phone_number.trim() : '',
    emailAddress: typeof data.email_address === 'string' ? data.email_address.trim() : '',
    updatedAt: data.updated_at || null,
  };
}
