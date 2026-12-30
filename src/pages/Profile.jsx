import { Link, useNavigate } from 'react-router-dom';
import { Heart, LogIn, LogOut, Package, ShoppingCart, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { EmptyState } from '../components/StatusViews';
import { formatDate, formatPrice } from '../utils/formatters';
import './Profile.css';

export default function Profile() {
  const { user, isAuthenticated, orders, logoutDemo } = useAuth();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { showToast } = useToast();
  const navigate = useNavigate();

  if (!isAuthenticated) {
    return (
      <main className="container section">
        <EmptyState
          icon={User}
          title="Sign in to view your profile"
          message="Create or sign into a local demo account to manage your profile and see order history."
          action={
            <>
              <Link to="/login" className="btn btn-primary">
                <LogIn size={16} />
                Sign In
              </Link>
              <Link to="/signup" className="btn btn-secondary">
                Create Account
              </Link>
            </>
          }
        />
      </main>
    );
  }

  const initials = user.name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const handleLogout = () => {
    logoutDemo();
    showToast('Signed out of demo session', 'info');
    navigate('/');
  };

  return (
    <main className="container">
      <header className="page-header">
        <span className="badge">My Account</span>
        <h1 className="page-header__title">Welcome, {user.name}</h1>
        <p className="page-header__subtitle">
          Manage your demo ShopEase account, saved items, and recent orders.
        </p>
      </header>

      <div className="profile-grid">
        <aside className="profile-card">
          <div className="profile-avatar">{initials || 'SE'}</div>
          <h2>{user.name}</h2>
          <p className="profile-email">{user.email}</p>
          <span className="badge">{user.tier || 'ShopEase Member'}</span>

          <div className="profile-stats">
            <div className="profile-stat">
              <strong>{orders.length}</strong>
              <span>Orders</span>
            </div>
            <div className="profile-stat">
              <strong>{wishlistCount}</strong>
              <span>Wishlist</span>
            </div>
            <div className="profile-stat">
              <strong>{cartCount}</strong>
              <span>In Cart</span>
            </div>
          </div>

          <div className="profile-links">
            <Link to="/cart" className="btn btn-primary">
              <ShoppingCart size={16} />
              View Cart
            </Link>
            <Link to="/wishlist" className="btn btn-secondary">
              <Heart size={16} />
              View Wishlist
            </Link>
            <button type="button" className="btn btn-secondary" onClick={handleLogout}>
              <LogOut size={16} />
              Sign Out
            </button>
          </div>
        </aside>

        <section className="orders-panel">
          <h2 className="orders-panel__title">Order History</h2>

          {orders.length === 0 ? (
            <EmptyState
              icon={Package}
              title="No orders yet"
              message="Once you complete a demo checkout, your order summary will appear right here."
              action={
                <Link to="/shop" className="btn btn-primary">
                  Start Shopping
                </Link>
              }
            />
          ) : (
            orders.map((order) => (
              <article key={order.id} className="order-card">
                <div className="order-card__top">
                  <span className="order-card__id">Order #{order.id}</span>
                  <span className="badge">{order.status}</span>
                </div>
                <div className="order-card__details">
                  <span>
                    Placed on <strong>{formatDate(order.date)}</strong>
                  </span>
                  <span>
                    Items: <strong>{order.itemCount}</strong>
                  </span>
                  <span>
                    Payment: <strong>{order.paymentMethod}</strong>
                  </span>
                  <span>
                    Total: <strong>{formatPrice(order.total)}</strong>
                  </span>
                </div>
              </article>
            ))
          )}
        </section>
      </div>
    </main>
  );
}
