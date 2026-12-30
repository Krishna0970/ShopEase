import { useMemo } from 'react';
import { Layers } from 'lucide-react';
import { deriveCategories, useProducts } from '../hooks/useProducts';
import CategoryCard from '../components/CategoryCard';
import { ErrorState, ProductGridSkeleton } from '../components/StatusViews';
import './Categories.css';

export default function Categories() {
  const { products, loading, error, retry } = useProducts();
  const categories = useMemo(() => deriveCategories(products), [products]);

  return (
    <main className="container">
      <header className="page-header">
        <span className="badge">
          <Layers size={14} />
          Departments
        </span>
        <h1 className="page-header__title">Browse All Categories</h1>
        <p className="page-header__subtitle">
          Jump straight into the collection you&apos;re looking for — each category updates
          automatically with live product counts and images.
        </p>
      </header>

      {error ? (
        <ErrorState message={error} onRetry={retry} />
      ) : loading ? (
        <ProductGridSkeleton count={8} />
      ) : (
        <div className="categories-page__grid">
          {categories.map((category) => (
            <CategoryCard key={category.slug} category={category} />
          ))}
        </div>
      )}
    </main>
  );
}
