import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { formatCategoryName } from '../utils/formatters';
import './CategoryCard.css';

export default function CategoryCard({ category }) {
  const label = formatCategoryName(category.slug);

  return (
    <Link to={`/shop?category=${encodeURIComponent(category.slug)}`} className="category-card">
      <div className="category-card__media">
        <img src={category.image} alt={label} loading="lazy" />
      </div>
      <div className="category-card__body">
        <div>
          <h3 className="category-card__title">{label}</h3>
          <p className="category-card__count">
            {category.count} {category.count === 1 ? 'item' : 'items'}
          </p>
        </div>
        <span className="category-card__arrow" aria-hidden="true">
          <ArrowRight size={16} />
        </span>
      </div>
    </Link>
  );
}
