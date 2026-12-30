import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ChevronRight,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
} from 'lucide-react';
import { useProduct, useProducts } from '../hooks/useProducts';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import ProductCard from '../components/ProductCard';
import { ErrorState, ProductGridSkeleton } from '../components/StatusViews';
import {
  formatCategoryName,
  formatDate,
  formatPrice,
  getOriginalPrice,
  getProductImage,
} from '../utils/formatters';
import './ProductDetails.css';

export default function ProductDetails() {
  const { id } = useParams();
  const { product, loading, error } = useProduct(id);
  const { products } = useProducts();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { showToast } = useToast();

  const [imageSelection, setImageSelection] = useState({ id: null, url: '' });
  const [qtySelection, setQtySelection] = useState({ id: null, value: 1 });

  const galleryImages = useMemo(() => {
    if (!product) return [];
    const list = Array.isArray(product.images) ? product.images.filter(Boolean) : [];
    const thumb = getProductImage(product);
    if (thumb && !list.includes(thumb)) {
      return [thumb, ...list];
    }
    return list.length > 0 ? list : thumb ? [thumb] : [];
  }, [product]);

  const selectedImage =
    imageSelection.id === id && galleryImages.includes(imageSelection.url)
      ? imageSelection.url
      : galleryImages[0] || '';

  const quantity = qtySelection.id === id ? qtySelection.value : 1;

  const setSelectedImage = (url) => setImageSelection({ id, url });
  const updateQty = (updater) =>
    setQtySelection((prev) => {
      const current = prev.id === id ? prev.value : 1;
      const next = typeof updater === 'function' ? updater(current) : updater;
      return { id, value: next };
    });

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.category === product.category && p.id !== product.id)
      .slice(0, 4);
  }, [products, product]);

  if (loading) {
    return (
      <main className="container section">
        <ProductGridSkeleton count={4} />
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="container section">
        <ErrorState
          title="Product Not Found"
          message={error || 'The product you are looking for does not exist.'}
        />
      </main>
    );
  }

  const saved = isInWishlist(product.id);
  const stock = Number(product.stock) || 0;
  const isOutOfStock = stock <= 0;
  const discount = Math.round(Number(product.discountPercentage) || 0);
  const originalPrice = getOriginalPrice(product.price, product.discountPercentage);

  const handleAddToCart = () => {
    addToCart(product, quantity);
    showToast(`Added ${quantity} × "${product.title}" to cart`);
  };

  const handleWishlist = () => {
    const added = toggleWishlist(product);
    showToast(
      added ? `Saved "${product.title}" to wishlist` : 'Removed from wishlist',
      added ? 'success' : 'info'
    );
  };

  return (
    <main className="container">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <ChevronRight size={14} />
        <Link to="/shop">Shop</Link>
        <ChevronRight size={14} />
        <Link to={`/shop?category=${encodeURIComponent(product.category)}`}>
          {formatCategoryName(product.category)}
        </Link>
        <ChevronRight size={14} />
        <span className="breadcrumbs__current">{product.title}</span>
      </nav>

      <section className="details-card">
        {/* Image Gallery */}
        <div className="gallery">
          <div className="gallery__main">
            <img src={selectedImage || getProductImage(product)} alt={product.title} />
          </div>
          {galleryImages.length > 1 && (
            <div className="gallery__thumbs">
              {galleryImages.map((imgUrl, index) => (
                <button
                  key={`${imgUrl}-${index}`}
                  type="button"
                  className={`gallery__thumb ${
                    selectedImage === imgUrl ? 'gallery__thumb--active' : ''
                  }`}
                  onClick={() => setSelectedImage(imgUrl)}
                  aria-label={`View image ${index + 1}`}
                >
                  <img src={imgUrl} alt={`${product.title} view ${index + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="details-info">
          <div className="details-info__top">
            <span className="badge">{formatCategoryName(product.category)}</span>
            {product.brand && (
              <span className="details-info__brand">by {product.brand}</span>
            )}
          </div>

          <h1 className="details-info__title">{product.title}</h1>

          <div className="details-info__rating-row">
            <span className="details-stars" aria-label={`Rated ${product.rating} out of 5`}>
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  size={16}
                  fill={i < Math.round(product.rating || 0) ? '#eab308' : 'none'}
                  color={i < Math.round(product.rating || 0) ? '#eab308' : '#cbd5e1'}
                />
              ))}
            </span>
            <span className="details-rating-text">
              {Number(product.rating || 0).toFixed(1)} rating
            </span>
            <span
              className={`stock-pill ${
                isOutOfStock
                  ? 'stock-pill--out'
                  : stock <= 10
                  ? 'stock-pill--low'
                  : 'stock-pill--in'
              }`}
            >
              {isOutOfStock
                ? 'Out of Stock'
                : stock <= 10
                ? `Only ${stock} left`
                : `In Stock (${stock} available)`}
            </span>
          </div>

          <div className="details-price-box">
            <span className="details-price">{formatPrice(product.price)}</span>
            {discount >= 5 && (
              <>
                <span className="details-original">{formatPrice(originalPrice)}</span>
                <span className="details-discount-badge">Save {discount}%</span>
              </>
            )}
          </div>

          <p className="details-description">{product.description}</p>

          <div className="details-qty-row">
            <span className="details-qty-label">Quantity:</span>
            <div className="qty-control">
              <button
                type="button"
                onClick={() => updateQty((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1 || isOutOfStock}
                aria-label="Decrease quantity"
              >
                <Minus size={16} />
              </button>
              <span aria-live="polite">{quantity}</span>
              <button
                type="button"
                onClick={() => updateQty((q) => Math.min(stock || 99, q + 1))}
                disabled={quantity >= stock || isOutOfStock}
                aria-label="Increase quantity"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          <div className="details-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleAddToCart}
              disabled={isOutOfStock}
            >
              <ShoppingCart size={18} />
              {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
            </button>
            <button
              type="button"
              className={`btn btn-secondary ${
                saved ? 'details-wishlist-btn--active' : ''
              }`}
              onClick={handleWishlist}
            >
              <Heart size={18} fill={saved ? 'currentColor' : 'none'} />
              {saved ? 'Saved in Wishlist' : 'Add to Wishlist'}
            </button>
          </div>

          <div className="details-guarantees">
            <div className="guarantee-item">
              <Truck size={18} />
              <strong>Delivery</strong>
              <span>{product.shippingInformation || 'Ships in 2–4 business days'}</span>
            </div>
            <div className="guarantee-item">
              <ShieldCheck size={18} />
              <strong>Warranty</strong>
              <span>{product.warrantyInformation || '1-year standard coverage'}</span>
            </div>
            <div className="guarantee-item">
              <RotateCcw size={18} />
              <strong>Returns</strong>
              <span>{product.returnPolicy || '30-day easy returns'}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Reviews */}
      {Array.isArray(product.reviews) && product.reviews.length > 0 && (
        <section className="reviews-section">
          <div className="section-header">
            <div>
              <span className="badge">Verified Feedback</span>
              <h2 className="section-header__title">Customer Reviews</h2>
            </div>
          </div>
          <div className="reviews-grid">
            {product.reviews.map((review, index) => (
              <article key={index} className="review-card">
                <div className="review-card__top">
                  <span className="review-card__name">{review.reviewerName}</span>
                  <span className="review-card__date">{formatDate(review.date)}</span>
                </div>
                <div className="details-stars" aria-label={`Rated ${review.rating} out of 5`}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={14}
                      fill={i < review.rating ? '#eab308' : 'none'}
                      color={i < review.rating ? '#eab308' : '#cbd5e1'}
                    />
                  ))}
                </div>
                <p className="review-card__comment">{review.comment}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="section">
          <div className="section-header">
            <div>
              <span className="badge">You May Also Like</span>
              <h2 className="section-header__title">Related Products</h2>
            </div>
            <Link
              to={`/shop?category=${encodeURIComponent(product.category)}`}
              className="btn btn-secondary"
            >
              View More
            </Link>
          </div>
          <div className="products-grid">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
