import { Link } from 'react-router-dom';
import { ArrowRight, Leaf, ShieldCheck, Sparkles } from 'lucide-react';
import './About.css';

const VALUES = [
  {
    icon: Sparkles,
    title: 'Curated Quality',
    desc: 'Every product in our storefront is organized for clarity, making it simple to discover high-rated essentials without clutter.',
  },
  {
    icon: Leaf,
    title: 'Minimal & Calm Design',
    desc: 'Inspired by modern retail leaders, ShopEase prioritizes clean spacing, intuitive filters, and stress-free browsing on every device.',
  },
  {
    icon: ShieldCheck,
    title: 'Built with Transparency',
    desc: 'ShopEase is a frontend-only React portfolio application powered by the public DummyJSON API and browser Local Storage.',
  },
];

export default function About() {
  return (
    <main className="container">
      <section className="about-hero">
        <span className="badge">Our Story</span>
        <h1>Making online shopping feel effortless, modern, and refined.</h1>
        <p>
          ShopEase was crafted to showcase how a clean, responsive React e-commerce
          experience can deliver speed, clarity, and delightful interactions without
          unnecessary friction.
        </p>
        <Link to="/shop" className="btn btn-primary">
          Explore the Store
          <ArrowRight size={17} />
        </Link>
      </section>

      <section className="about-values">
        {VALUES.map((item) => {
          const Icon = item.icon;
          return (
            <article key={item.title} className="value-card">
              <span className="value-card__icon">
                <Icon size={22} />
              </span>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </article>
          );
        })}
      </section>

      <section className="about-stats">
        <div className="about-stat">
          <strong>100+</strong>
          <span>Live Products</span>
        </div>
        <div className="about-stat">
          <strong>20+</strong>
          <span>Categories</span>
        </div>
        <div className="about-stat">
          <strong>100%</strong>
          <span>Responsive UI</span>
        </div>
        <div className="about-stat">
          <strong>0</strong>
          <span>Backend Required</span>
        </div>
      </section>
    </main>
  );
}
