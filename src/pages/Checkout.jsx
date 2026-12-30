import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Banknote,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { EmptyState } from '../components/StatusViews';
import { formatPrice } from '../utils/formatters';
import './Checkout.css';

const PAYMENT_METHODS = [
  { id: 'card', label: 'Credit / Debit Card', icon: CreditCard },
  { id: 'upi', label: 'Instant Wallet / UPI', icon: Smartphone },
  { id: 'cod', label: 'Cash on Delivery', icon: Banknote },
];

export default function Checkout() {
  const { cartItems, cartCount, subtotal, shipping, tax, total, clearCart } = useCart();
  const { user, addOrder } = useAuth();
  const { showToast } = useToast();

  const [paymentMethod, setPaymentMethod] = useState('card');
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    cardName: user?.name || '',
    cardNumber: '',
    expiry: '',
    cvv: '',
  });

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const next = {};
    if (!form.fullName.trim()) next.fullName = 'Full name is required.';
    if (!form.email.includes('@')) next.email = 'Enter a valid email address.';
    if (form.phone.replace(/\D/g, '').length < 7) next.phone = 'Enter a valid phone number.';
    if (!form.address.trim()) next.address = 'Street address is required.';
    if (!form.city.trim()) next.city = 'City is required.';
    if (!form.postalCode.trim()) next.postalCode = 'Postal code is required.';

    if (paymentMethod === 'card') {
      if (!form.cardName.trim()) next.cardName = 'Name on card is required.';
      if (form.cardNumber.replace(/\s/g, '').length < 12) {
        next.cardNumber = 'Enter a demo card number (12+ digits).';
      }
      if (!form.expiry.trim()) next.expiry = 'Expiry date required.';
      if (form.cvv.trim().length < 3) next.cvv = 'CVV required.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) {
      showToast('Please fix the highlighted fields before placing your order.', 'error');
      return;
    }

    const order = {
      id: `SE-${Math.floor(100000 + Math.random() * 900000)}`,
      date: new Date().toISOString(),
      customerName: form.fullName.trim(),
      email: form.email.trim(),
      shippingAddress: `${form.address.trim()}, ${form.city.trim()} ${form.postalCode.trim()}`,
      paymentMethod:
        PAYMENT_METHODS.find((m) => m.id === paymentMethod)?.label || 'Card',
      itemCount: cartCount,
      total,
      status: 'Confirmed (Demo)',
      items: cartItems,
    };

    addOrder(order);
    clearCart();
    setConfirmedOrder(order);
    showToast('Demo order placed successfully!');
  };

  if (confirmedOrder) {
    return (
      <main className="container">
        <section className="confirmation-card">
          <span className="confirmation-icon">
            <CheckCircle2 size={38} />
          </span>
          <h1>Thank you for your order!</h1>
          <p>
            Your demo order has been confirmed and saved to your account history. No real
            payment was charged.
          </p>

          <div className="confirmation-meta">
            <div>
              <span>Order Number</span>
              <strong>{confirmedOrder.id}</strong>
            </div>
            <div>
              <span>Total Paid (Demo)</span>
              <strong>{formatPrice(confirmedOrder.total)}</strong>
            </div>
            <div>
              <span>Shipping To</span>
              <strong>{confirmedOrder.shippingAddress}</strong>
            </div>
            <div>
              <span>Payment Method</span>
              <strong>{confirmedOrder.paymentMethod}</strong>
            </div>
          </div>

          <div className="confirmation-actions">
            <Link to="/profile" className="btn btn-primary">
              View Order History
              <ArrowRight size={16} />
            </Link>
            <Link to="/shop" className="btn btn-secondary">
              Continue Shopping
            </Link>
          </div>
        </section>
      </main>
    );
  }

  if (cartItems.length === 0) {
    return (
      <main className="container section">
        <EmptyState
          icon={ShoppingBag}
          title="No items to check out"
          message="Your cart is currently empty. Add products before proceeding to checkout."
          action={
            <Link to="/shop" className="btn btn-primary">
              Browse Shop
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
        <span className="badge">
          <ShieldCheck size={14} />
          Demo Checkout
        </span>
        <h1 className="page-header__title">Complete Your Order</h1>
        <p className="page-header__subtitle">
          Frontend demonstration checkout — no real charges or payment processing occur.
        </p>
      </header>

      <form className="checkout-layout" onSubmit={handleSubmit} noValidate>
        <div className="checkout-form">
          {/* Customer Info */}
          <section className="checkout-section">
            <h2 className="checkout-section__title">
              <span className="checkout-step-num">1</span>
              Customer Information
            </h2>
            <div className="form-grid">
              <div className="form-field form-field--full">
                <label htmlFor="fullName">Full Name</label>
                <input
                  id="fullName"
                  type="text"
                  placeholder="Alex Morgan"
                  value={form.fullName}
                  onChange={(e) => handleChange('fullName', e.target.value)}
                />
                {errors.fullName && (
                  <span className="form-field__error">{errors.fullName}</span>
                )}
              </div>
              <div className="form-field">
                <label htmlFor="email">Email Address</label>
                <input
                  id="email"
                  type="email"
                  placeholder="alex@example.com"
                  value={form.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                />
                {errors.email && <span className="form-field__error">{errors.email}</span>}
              </div>
              <div className="form-field">
                <label htmlFor="phone">Phone Number</label>
                <input
                  id="phone"
                  type="tel"
                  placeholder="+1 (555) 234-5678"
                  value={form.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                />
                {errors.phone && <span className="form-field__error">{errors.phone}</span>}
              </div>
            </div>
          </section>

          {/* Shipping Address */}
          <section className="checkout-section">
            <h2 className="checkout-section__title">
              <span className="checkout-step-num">2</span>
              Shipping Address
            </h2>
            <div className="form-grid">
              <div className="form-field form-field--full">
                <label htmlFor="address">Street Address</label>
                <input
                  id="address"
                  type="text"
                  placeholder="742 Evergreen Terrace, Apt 4B"
                  value={form.address}
                  onChange={(e) => handleChange('address', e.target.value)}
                />
                {errors.address && (
                  <span className="form-field__error">{errors.address}</span>
                )}
              </div>
              <div className="form-field">
                <label htmlFor="city">City</label>
                <input
                  id="city"
                  type="text"
                  placeholder="Austin"
                  value={form.city}
                  onChange={(e) => handleChange('city', e.target.value)}
                />
                {errors.city && <span className="form-field__error">{errors.city}</span>}
              </div>
              <div className="form-field">
                <label htmlFor="state">State / Region</label>
                <input
                  id="state"
                  type="text"
                  placeholder="TX"
                  value={form.state}
                  onChange={(e) => handleChange('state', e.target.value)}
                />
              </div>
              <div className="form-field">
                <label htmlFor="postalCode">Postal Code</label>
                <input
                  id="postalCode"
                  type="text"
                  placeholder="78701"
                  value={form.postalCode}
                  onChange={(e) => handleChange('postalCode', e.target.value)}
                />
                {errors.postalCode && (
                  <span className="form-field__error">{errors.postalCode}</span>
                )}
              </div>
            </div>
          </section>

          {/* Payment Method */}
          <section className="checkout-section">
            <h2 className="checkout-section__title">
              <span className="checkout-step-num">3</span>
              Payment Method (UI Demo)
            </h2>

            <div className="payment-options">
              {PAYMENT_METHODS.map((method) => {
                const Icon = method.icon;
                return (
                  <button
                    key={method.id}
                    type="button"
                    className={`payment-option ${
                      paymentMethod === method.id ? 'payment-option--active' : ''
                    }`}
                    onClick={() => setPaymentMethod(method.id)}
                  >
                    <Icon size={20} />
                    <span>{method.label}</span>
                  </button>
                );
              })}
            </div>

            {paymentMethod === 'card' && (
              <div className="form-grid">
                <div className="form-field form-field--full">
                  <label htmlFor="cardName">Name on Card</label>
                  <input
                    id="cardName"
                    type="text"
                    placeholder="Alex Morgan"
                    value={form.cardName}
                    onChange={(e) => handleChange('cardName', e.target.value)}
                  />
                  {errors.cardName && (
                    <span className="form-field__error">{errors.cardName}</span>
                  )}
                </div>
                <div className="form-field form-field--full">
                  <label htmlFor="cardNumber">Card Number (Demo Only)</label>
                  <input
                    id="cardNumber"
                    type="text"
                    placeholder="4242 4242 4242 4242"
                    value={form.cardNumber}
                    onChange={(e) => handleChange('cardNumber', e.target.value)}
                  />
                  {errors.cardNumber && (
                    <span className="form-field__error">{errors.cardNumber}</span>
                  )}
                </div>
                <div className="form-field">
                  <label htmlFor="expiry">Expiry (MM/YY)</label>
                  <input
                    id="expiry"
                    type="text"
                    placeholder="08/29"
                    value={form.expiry}
                    onChange={(e) => handleChange('expiry', e.target.value)}
                  />
                  {errors.expiry && (
                    <span className="form-field__error">{errors.expiry}</span>
                  )}
                </div>
                <div className="form-field">
                  <label htmlFor="cvv">CVV</label>
                  <input
                    id="cvv"
                    type="text"
                    placeholder="123"
                    value={form.cvv}
                    onChange={(e) => handleChange('cvv', e.target.value)}
                  />
                  {errors.cvv && <span className="form-field__error">{errors.cvv}</span>}
                </div>
              </div>
            )}

            <div className="checkout-demo-note">
              This is a simulated frontend checkout for portfolio demonstration. Do not enter
              real banking or card credentials.
            </div>
          </section>
        </div>

        {/* Summary */}
        <aside className="summary-card">
          <h2 className="summary-card__title">Order Summary ({cartCount})</h2>

          <div className="checkout-items">
            {cartItems.map((item) => (
              <div key={item.id} className="checkout-item">
                <img src={item.thumbnail} alt={item.title} />
                <div className="checkout-item__info">
                  <div className="checkout-item__title">{item.title}</div>
                  <div className="checkout-item__qty">Qty: {item.quantity}</div>
                </div>
                <div className="checkout-item__price">
                  {formatPrice(item.price * item.quantity)}
                </div>
              </div>
            ))}
          </div>

          <div className="summary-rows">
            <div className="summary-row">
              <span>Subtotal</span>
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
            <button type="submit" className="btn btn-primary">
              Place Demo Order
              <ArrowRight size={17} />
            </button>
            <Link to="/cart" className="btn btn-secondary">
              Back to Cart
            </Link>
          </div>
        </aside>
      </form>
    </main>
  );
}
