export function formatPrice(amount) {
  const num = Number(amount) || 0;
  return `KSh ${num.toLocaleString('en-KE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatShortPrice(amount) {
  const num = Number(amount) || 0;
  return `KSh ${num.toLocaleString('en-KE', {
    maximumFractionDigits: 0,
  })}`;
}

export function getDiscountPercent(price, previousPrice) {
  if (!previousPrice || previousPrice <= price) return 0;
  return Math.round(((previousPrice - price) / previousPrice) * 100);
}

export function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
