import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Headphones,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Tag,
  Truck,
} from 'lucide-react';
import { deriveCategories, useProducts } from '../hooks/useProducts';
import CategoryCard from '../components/CategoryCard';
import ProductCard from '../components/ProductCard';
import { ErrorState, ProductGridSkeleton } from '../components/StatusViews';
import { formatPrice, getProductImage } from '../utils/formatters';
import './Home.css';

const PERKS = [
  {
    icon: Truck,
    title: 'Fast Free Shipping',
    desc: 'Complimentary delivery on every order over $75.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Checkout',
    desc: 'Smooth, transparent order flow with zero hidden fees.',
  },
  {
    icon: RotateCcw,
    title: '30-Day Returns',
    desc: 'Changed your mind? Return any unused item effortlessly.',
  },
  {
    icon: Headphones,
    title: 'Friendly Support',
    desc: 'Helpful customer care whenever you need a hand.',
  },
];

export default function Home() {
  const { products, loading, error, retry } = useProducts();

  const categories = useMemo(() => deriveCategories(products), [products]);

  const heroItems = useMemo(() => {
    const curated = [...products].sort((a, b) => (b.rating || 0) - (a.rating || 0));
    return curated.slice(0, 3);
  }, [products]);

  const featuredProducts = useMemo(() => {
    return [...products]
      .sort((a, b) => (b.rating || 0) - (a.rating || 0))
      .slice(0, 8);
  }, [products]);

  const dealProducts = useMemo(() => {
    return [...products]
      .sort((a, b) => (b.discountPercentage || 0) - (a.discountPercentage || 0))
      .slice(0, 4);
  }, [products]);

  const promoProduct = dealProducts[0] || products[0] || null;

  return (
    <main>
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero__card">
            <div className="hero__content">
              <span className="badge">
                <Sparkles size={14} />
                Curated Everyday Essentials
              </span>
              <h1 className="hero__title">
                Elevate Your Space with{' '}
                <span className="hero__title-accent">Modern Simplicity</span>
              </h1>
              <p className="hero__subtitle">
                Discover hand-picked tech, beauty, fragrance, and lifestyle products
                designed to make daily life easier — all in one calm shopping experience.
              </p>
              <div className="hero__actions">
                <Link to="/shop" className="btn btn-primary">
                  Shop Collection
                  <ArrowRight size={17} />
                </Link>
                <Link to="/categories" className="btn btn-secondary">
                  Explore Categories
                </Link>
              </div>
              <div className="hero__stats">
                <div className="hero__stat">
                  <strong>{products.length || '100'}+</strong>
                  <span>Curated Products</span>
                </div>
                <div className="hero__stat">
                  <strong>{categories.length || '20'}+</strong>
                  <span>Categories</span>
                </div>
                <div className="hero__stat">
                  <strong>4.8/5</strong>
                  <span>Customer Rating</span>
                </div>
              </div>
            </div>

            {heroItems.length > 0 && (
              <div className="hero__visual">
                {heroItems.map((item, idx) => (
                  <Link
                    key={item.id}
                    to={`/product/${item.id}`}
                    className={`hero__tile ${idx === 0 ? 'hero__tile--tall' : ''}`}
                  >
                    <div className="hero__tile-media">
                      <img src={getProductImage(item)} alt={item.title} />
                    </div>
                    <div className="hero__tile-meta">
                      <span className="hero__tile-title">{item.title}</span>
                      <span className="hero__tile-price">{formatPrice(item.price)}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Service Highlights */}
          <div className="perks-grid">
            {PERKS.map((perk) => {
              const Icon = perk.icon;
              return (
                <div key={perk.title} className="perk-card">
                  <span className="perk-card__icon">
                    <Icon size={20} />
                  </span>
                  <div>
                    <h3>{perk.title}</h3>
                    <p>{perk.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="badge">Shop by Category</span>
              <h2 className="section-header__title">Find What You Love</h2>
              <p className="section-header__subtitle">
                Explore popular departments powered by live catalog data.
              </p>
            </div>
            <Link to="/categories" className="btn btn-secondary">
              View All Categories
              <ArrowRight size={16} />
            </Link>
          </div>

          {error ? (
            <ErrorState message={error} onRetry={retry} />
          ) : loading ? (
            <ProductGridSkeleton count={4} />
          ) : (
            <div className="categories-grid">
              {categories.slice(0, 4).map((category) => (
                <CategoryCard key={category.slug} category={category} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Featured Products */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="badge">Customer Favorites</span>
              <h2 className="section-header__title">Featured Products</h2>
              <p className="section-header__subtitle">
                Top-rated picks our shoppers keep coming back for.
              </p>
            </div>
            <Link to="/shop" className="btn btn-secondary">
              Shop All Products
              <ArrowRight size={16} />
            </Link>
          </div>

          {error ? (
            <ErrorState message={error} onRetry={retry} />
          ) : loading ? (
            <ProductGridSkeleton count={8} />
          ) : (
            <div className="products-grid">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Promotional Section */}
      {!error && promoProduct && (
        <section className="section">
          <div className="container">
            <div className="promo-banner">
              <div>
                <span className="promo-banner__badge">
                  <Tag size={14} />
                  Limited-Time Seasonal Savings
                </span>
                <h2>Save up to {Math.round(promoProduct.discountPercentage || 15)}% on Bestsellers</h2>
                <p>
                  Refresh your daily essentials without stretching your budget.
                  Browse our biggest markdowns before they sell out.
                </p>
                <Link to="/shop?sort=price-asc" className="btn promo-banner__cta">
                  Shop Best Deals
                  <ArrowRight size={17} />
                </Link>
              </div>
              <Link to={`/product/${promoProduct.id}`} className="promo-banner__media">
                <img src={getProductImage(promoProduct)} alt={promoProduct.title} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Best Deals Grid */}
      {!loading && !error && dealProducts.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-header">
              <div>
                <span className="badge">Special Offers</span>
                <h2 className="section-header__title">Biggest Markdowns</h2>
                <p className="section-header__subtitle">
                  High-value finds with the steepest discounts right now.
                </p>
              </div>
              <Link to="/shop?sort=rating-desc" className="btn btn-secondary">
                Explore More
                <ArrowRight size={16} />
              </Link>
            </div>
            <div className="products-grid">
              {dealProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
