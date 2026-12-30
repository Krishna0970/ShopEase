import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ShoppingBag } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import './Footer.css';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  const [email, setEmail] = useState('');
  const { showToast } = useToast();

  const handleSubscribe = (event) => {
    event.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    showToast('Thanks for subscribing to ShopEase updates!');
    setEmail('');
  };

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div>
            <Link to="/" className="footer__brand">
              <span className="footer__brand-icon">
                <ShoppingBag size={19} strokeWidth={2.2} />
              </span>
              <span>ShopEase</span>
            </Link>
            <p className="footer__desc">
              Thoughtfully curated essentials designed for modern everyday living.
              Seamless shopping, fair prices, and fast delivery.
            </p>
            <div className="footer__contact-list">
              <span className="footer__contact-item">
                <Mail size={15} /> support@shopease.demo
              </span>
              <span className="footer__contact-item">
                <Phone size={15} /> +1 (800) 555-0194
              </span>
              <span className="footer__contact-item">
                <MapPin size={15} /> 420 Market Street, Suite 300
              </span>
            </div>
          </div>

          <div>
            <h3 className="footer__heading">Shop</h3>
            <ul className="footer__links">
              <li><Link to="/shop">All Products</Link></li>
              <li><Link to="/categories">Browse Categories</Link></li>
              <li><Link to="/shop?sort=rating-desc">Top Rated</Link></li>
              <li><Link to="/shop?sort=price-asc">Budget Finds</Link></li>
              <li><Link to="/wishlist">My Wishlist</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="footer__heading">Company</h3>
            <ul className="footer__links">
              <li><Link to="/about">About ShopEase</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
              <li><Link to="/cart">Shopping Cart</Link></li>
              <li><Link to="/profile">My Account</Link></li>
              <li><Link to="/checkout">Checkout</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="footer__heading">Stay in the Loop</h3>
            <p className="footer__newsletter-text">
              Join our newsletter for seasonal launches and exclusive offers.
            </p>
            <form className="footer__newsletter" onSubmit={handleSubscribe}>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-label="Email address for newsletter"
              />
              <button type="submit">Join</button>
            </form>
          </div>
        </div>

        <div className="footer__bottom">
          <span>© {CURRENT_YEAR} ShopEase. Frontend demo powered by DummyJSON.</span>
          <span>Built with React, Vite &amp; React Router</span>
        </div>
      </div>
    </footer>
  );
}
