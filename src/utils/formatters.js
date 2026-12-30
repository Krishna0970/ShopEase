/**
 * Format a numeric value as a USD currency string.
 */
export function formatPrice(value) {
  const num = Number(value) || 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(num);
}

/**
 * Compute the original (pre-discount) price from DummyJSON's price and discountPercentage.
 */
export function getOriginalPrice(price, discountPercentage) {
  const p = Number(price) || 0;
  const d = Number(discountPercentage) || 0;
  if (d <= 0 || d >= 100) return p;
  return p / (1 - d / 100);
}

/**
 * Turn a slug like "home-decoration" or "mens-shirts" into "Home Decoration".
 */
export function formatCategoryName(slug) {
  if (!slug) return '';
  return slug
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

/**
 * Format an ISO date string into a clean readable date.
 */
export function formatDate(isoString) {
  if (!isoString) return '';
  try {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

/**
 * Pick a reliable image URL from a product object.
 */
export function getProductImage(product) {
  if (!product) return '';
  return product.thumbnail || product.images?.[0] || '';
}
