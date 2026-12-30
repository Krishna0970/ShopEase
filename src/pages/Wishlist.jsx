import { Link } from 'react-router-dom';
import { ArrowRight, Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { EmptyState } from '../components/StatusViews';
import { formatCategoryName, formatPrice } from '../utils/formatters';
import './Wishlist.css';

export default function Wishlist() {
  const { wishlistItems, removeFromWishlist, clearWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const handleMoveToCart = (item) => {
    addToCart(item, 1);
    removeFromWishlist(item.id);
    showToast(`Moved "${item.title}" to cart`);
  };

  const handleRemove = (item) => {
    removeFromWishlist(item.id);
    showToast(`Removed "${item.title}" from wishlist`, 'info');
  };

  if (wishlistItems.length === 0) {
    return (
      <main className="container section">
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          message="Tap the heart icon on any product to save your favorites for later."
          action={
            <Link to="/shop" className="btn btn-primary">
              Explore Products
              <ArrowRight size={16} />
            </Link>
          }
        />
      </main>
    );
  }

  return (
    <main className="container">
      <header className="page-header">
        <span className="badge">Saved Favorites</span>
        <h1 className="page-header__title">My Wishlist ({wishlistItems.length})</h1>
        <p className="page-header__subtitle">
          Keep track of pieces you love and move them to your cart with one click.
        </p>
      </header>

      <div className="wishlist-toolbar">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            clearWishlist();
            showToast('Cleared wishlist', 'info');
          }}
        >
          Clear Wishlist
        </button>
      </div>

      <section className="wishlist-grid" aria-label="Wishlist products">
        {wishlistItems.map((item) => (
          <article key={item.id} className="wishlist-card">
            <Link to={`/product/${item.id}`} className="wishlist-card__media">
              <img src={item.thumbnail} alt={item.title} />
            </Link>
            <div className="wishlist-card__body">
              <span className="wishlist-card__cat">
                {formatCategoryName(item.category)}
              </span>
              <Link to={`/product/${item.id}`} className="wishlist-card__title">
                {item.title}
              </Link>
              <span className="wishlist-card__price">{formatPrice(item.price)}</span>
              <div className="wishlist-card__actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => handleMoveToCart(item)}
                >
                  <ShoppingCart size={15} />
                  Add to Cart
                </button>
                <button
                  type="button"
                  className="wishlist-delete-btn"
                  onClick={() => handleRemove(item)}
                  aria-label={`Remove ${item.title} from wishlist`}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
