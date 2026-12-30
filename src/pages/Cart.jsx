import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { EmptyState } from '../components/StatusViews';
import { formatCategoryName, formatPrice } from '../utils/formatters';
import './Cart.css';

export default function Cart() {
  const {
    cartItems,
    cartCount,
    subtotal,
    shipping,
    tax,
    total,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();
  const { showToast } = useToast();

  const amountForFreeShipping = Math.max(0, 75 - subtotal);

  const handleRemove = (item) => {
    removeFromCart(item.id);
    showToast(`Removed "${item.title}" from cart`, 'info');
  };

  const handleClear = () => {
    clearCart();
    showToast('Your shopping cart has been cleared', 'info');
  };

  if (cartItems.length === 0) {
    return (
      <main className="container section">
        <EmptyState
          icon={ShoppingCart}
          title="Your cart is empty"
          message="Looks like you haven't added anything yet. Explore our curated essentials to get started."
          action={
            <Link to="/shop" className="btn btn-primary">
              Start Shopping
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
        <span className="badge">Shopping Bag</span>
        <h1 className="page-header__title">Your Cart ({cartCount} items)</h1>
        <p className="page-header__subtitle">
          Review your items, adjust quantities, and proceed to checkout whenever you&apos;re ready.
        </p>
      </header>

      <div className="cart-layout">
        <section className="cart-list" aria-label="Cart items">
          {cartItems.map((item) => (
            <article key={item.id} className="cart-item">
              <Link to={`/product/${item.id}`} className="cart-item__img">
                <img src={item.thumbnail} alt={item.title} />
              </Link>

              <div>
                <span className="cart-item__category">
                  {formatCategoryName(item.category)}
                </span>
                <Link to={`/product/${item.id}`} className="cart-item__title">
                  {item.title}
                </Link>
                <p className="cart-item__unit">{formatPrice(item.price)} each</p>

                <div className="cart-item__controls">
                  <div className="qty-control">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      aria-label={`Decrease quantity of ${item.title}`}
                    >
                      <Minus size={15} />
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      disabled={item.quantity >= item.stock}
                      aria-label={`Increase quantity of ${item.title}`}
                    >
                      <Plus size={15} />
                    </button>
                  </div>

                  <button
                    type="button"
                    className="cart-remove-btn"
                    onClick={() => handleRemove(item)}
                  >
                    <Trash2 size={15} />
                    Remove
                  </button>
                </div>
              </div>

              <div className="cart-item__subtotal">
                {formatPrice(item.price * item.quantity)}
              </div>
            </article>
          ))}

          <button type="button" className="cart-clear-btn" onClick={handleClear}>
            Clear Shopping Cart
          </button>
        </section>

        <aside className="summary-card" aria-label="Order summary">
          <h2 className="summary-card__title">Order Summary</h2>

          {amountForFreeShipping > 0 ? (
            <div className="summary-shipping-note">
              Add {formatPrice(amountForFreeShipping)} more to unlock free express shipping!
            </div>
          ) : (
            <div className="summary-shipping-note">
              🎉 You&apos;ve unlocked free express shipping!
            </div>
          )}

          <div className="summary-rows">
            <div className="summary-row">
              <span>Subtotal ({cartCount} items)</span>
              <strong>{formatPrice(subtotal)}</strong>
            </div>
            <div className="summary-row">
              <span>Shipping</span>
              {shipping === 0 ? (
                <span className="summary-free">Free</span>
              ) : (
                <strong>{formatPrice(shipping)}</strong>
              )}
            </div>
            <div className="summary-row">
              <span>Estimated Tax (8%)</span>
              <strong>{formatPrice(tax)}</strong>
            </div>
          </div>

          <div className="summary-total">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>

          <div className="summary-card__actions">
            <Link to="/checkout" className="btn btn-primary">
              Proceed to Checkout
              <ArrowRight size={17} />
            </Link>
            <Link to="/shop" className="btn btn-secondary">
              Continue Shopping
            </Link>
          </div>
        </aside>
      </div>
    </main>
  );
}
