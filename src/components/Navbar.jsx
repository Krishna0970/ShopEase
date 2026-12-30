import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Heart,
  Menu,
  Search,
  ShoppingBag,
  ShoppingCart,
  User,
  X,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  { to: '/categories', label: 'Categories' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    setMenuOpen(false);
    if (trimmed) {
      navigate(`/shop?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/shop');
    }
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <div className="announcement-bar">
        Free express shipping on orders over $75 &nbsp;•&nbsp; Hassle-free 30-day returns
      </div>
      <header className="navbar-wrap">
        <div className="container navbar">
          <Link to="/" className="navbar__brand" onClick={closeMenu}>
            <span className="navbar__brand-icon">
              <ShoppingBag size={20} strokeWidth={2.2} />
            </span>
            <span>
              Shop<span className="navbar__brand-accent">Ease</span>
            </span>
          </Link>

          <nav className="navbar__links" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `navbar__link ${isActive ? 'navbar__link--active' : ''}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <form className="navbar__search" onSubmit={handleSearchSubmit} role="search">
            <Search size={16} className="navbar__search-icon" />
            <input
              type="search"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search products"
            />
          </form>

          <div className="navbar__actions">
            <Link
              to="/wishlist"
              className="navbar__icon-btn"
              aria-label={`Wishlist with ${wishlistCount} items`}
              title="Wishlist"
            >
              <Heart size={20} />
              {wishlistCount > 0 && <span className="navbar__badge">{wishlistCount}</span>}
            </Link>

            <Link
              to="/cart"
              className="navbar__icon-btn"
              aria-label={`Shopping cart with ${cartCount} items`}
              title="Cart"
            >
              <ShoppingCart size={20} />
              {cartCount > 0 && <span className="navbar__badge">{cartCount}</span>}
            </Link>

            <Link
              to={isAuthenticated ? '/profile' : '/login'}
              className="navbar__icon-btn"
              aria-label={isAuthenticated ? 'User profile' : 'Sign in'}
              title={isAuthenticated ? 'My Profile' : 'Login'}
            >
              <User size={20} />
            </Link>

            <button
              type="button"
              className="navbar__menu-btn"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="navbar__mobile">
            <form
              className="navbar__mobile-search"
              onSubmit={handleSearchSubmit}
              role="search"
            >
              <Search size={16} className="navbar__mobile-search-icon" />
              <input
                type="search"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search products"
              />
            </form>
            <nav className="navbar__mobile-links" aria-label="Mobile navigation">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    `navbar__link ${isActive ? 'navbar__link--active' : ''}`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <NavLink
                to={isAuthenticated ? '/profile' : '/login'}
                onClick={closeMenu}
                className={({ isActive }) =>
                  `navbar__link ${isActive ? 'navbar__link--active' : ''}`
                }
              >
                {isAuthenticated ? 'My Profile' : 'Login / Sign Up'}
              </NavLink>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
