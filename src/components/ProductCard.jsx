import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import {
  formatCategoryName,
  formatPrice,
  getOriginalPrice,
  getProductImage,
} from '../utils/formatters';
import './ProductCard.css';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { showToast } = useToast();

  const saved = isInWishlist(product.id);
  const discount = Math.round(Number(product.discountPercentage) || 0);
  const originalPrice = getOriginalPrice(product.price, product.discountPercentage);

  const handleAddToCart = () => {
    addToCart(product, 1);
    showToast(`Added "${product.title}" to cart`);
  };

  const handleToggleWishlist = (event) => {
    event.preventDefault();
    event.stopPropagation();
    const added = toggleWishlist(product);
    showToast(
      added ? `Saved "${product.title}" to wishlist` : `Removed from wishlist`,
      added ? 'success' : 'info'
    );
  };

  return (
    <article className="product-card">
      <div className="product-card__image-wrap">
        {discount >= 5 && (
          <span className="product-card__discount">-{discount}%</span>
        )}
        <button
          type="button"
          className={`product-card__wishlist ${saved ? 'product-card__wishlist--active' : ''}`}
          onClick={handleToggleWishlist}
          aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
          aria-pressed={saved}
        >
          <Heart size={17} fill={saved ? 'currentColor' : 'none'} />
        </button>
        <Link to={`/product/${product.id}`} aria-label={`View ${product.title}`}>
          <img src={getProductImage(product)} alt={product.title} loading="lazy" />
        </Link>
      </div>

      <div className="product-card__body">
        <div className="product-card__meta">
          <span className="product-card__category">
            {formatCategoryName(product.category)}
          </span>
          <span className="product-card__rating" aria-label={`Rated ${product.rating} out of 5`}>
            <Star size={13} fill="#eab308" color="#eab308" />
            {Number(product.rating || 0).toFixed(1)}
          </span>
        </div>

        <Link to={`/product/${product.id}`} className="product-card__title">
          {product.title}
        </Link>

        <div className="product-card__prices">
          <span className="product-card__price">{formatPrice(product.price)}</span>
          {discount >= 5 && (
            <span className="product-card__original">{formatPrice(originalPrice)}</span>
          )}
        </div>

        <button
          type="button"
          className="btn btn-primary product-card__btn"
          onClick={handleAddToCart}
        >
          <ShoppingCart size={16} />
          Add to Cart
        </button>
      </div>
    </article>
  );
}
