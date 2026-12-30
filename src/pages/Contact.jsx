import { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import './Contact.css';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const { showToast } = useToast();

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Name is required.';
    if (!/\S+@\S+\.\S+/.test(form.email)) next.email = 'Valid email is required.';
    if (!form.message.trim() || form.message.trim().length < 10) {
      next.message = 'Please write at least 10 characters.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;

    setSubmitted(true);
    setForm({ name: '', email: '', subject: '', message: '' });
    showToast('Message received! We will reply shortly (demo).');
  };

  return (
    <main className="container">
      <header className="page-header">
        <span className="badge">Get in Touch</span>
        <h1 className="page-header__title">Contact ShopEase</h1>
        <p className="page-header__subtitle">
          Questions about a product, order, or feedback on the storefront? We&apos;d love to
          hear from you.
        </p>
      </header>

      <div className="contact-layout">
        <section className="contact-info">
          <div className="contact-info-card">
            <span className="contact-info-card__icon">
              <Mail size={20} />
            </span>
            <div>
              <h3>Email Support</h3>
              <p>support@shopease.demo</p>
            </div>
          </div>

          <div className="contact-info-card">
            <span className="contact-info-card__icon">
              <Phone size={20} />
            </span>
            <div>
              <h3>Phone</h3>
              <p>+1 (800) 555-0194</p>
            </div>
          </div>

          <div className="contact-info-card">
            <span className="contact-info-card__icon">
              <MapPin size={20} />
            </span>
            <div>
              <h3>Headquarters</h3>
              <p>420 Market Street, Suite 300, Austin, TX</p>
            </div>
          </div>

          <div className="contact-info-card">
            <span className="contact-info-card__icon">
              <Clock size={20} />
            </span>
            <div>
              <h3>Support Hours</h3>
              <p>Mon – Fri: 9:00 AM – 6:00 PM CST</p>
            </div>
          </div>
        </section>

        <section className="contact-form-card">
          <h2>Send Us a Message</h2>
          <p>Fill out the form below (frontend demo submission).</p>

          {submitted && (
            <div className="contact-success" role="status">
              <CheckCircle2 size={20} />
              Thanks for reaching out! Your demo message has been recorded.
            </div>
          )}

          <form className="contact-form" onSubmit={handleSubmit} noValidate>
            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="contact-name">Your Name</label>
                <input
                  id="contact-name"
                  type="text"
                  placeholder="Alex Morgan"
                  value={form.name}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, name: e.target.value }));
                    if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
                  }}
                />
                {errors.name && <span className="form-field__error">{errors.name}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="contact-email">Email Address</label>
                <input
                  id="contact-email"
                  type="email"
                  placeholder="alex@example.com"
                  value={form.email}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, email: e.target.value }));
                    if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                  }}
                />
                {errors.email && <span className="form-field__error">{errors.email}</span>}
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="contact-subject">Subject (Optional)</label>
              <input
                id="contact-subject"
                type="text"
                placeholder="Product question or feedback"
                value={form.subject}
                onChange={(e) => setForm((prev) => ({ ...prev, subject: e.target.value }))}
              />
            </div>

            <div className="form-field">
              <label htmlFor="contact-message">Message</label>
              <textarea
                id="contact-message"
                rows={5}
                placeholder="How can we help you?"
                value={form.message}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, message: e.target.value }));
                  if (errors.message) setErrors((prev) => ({ ...prev, message: '' }));
                }}
              />
              {errors.message && (
                <span className="form-field__error">{errors.message}</span>
              )}
            </div>

            <button type="submit" className="btn btn-primary">
              <Send size={16} />
              Send Message
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
