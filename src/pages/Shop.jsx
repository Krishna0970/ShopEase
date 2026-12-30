import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PackageSearch, Search, SlidersHorizontal, X } from 'lucide-react';
import { deriveCategories, useProducts } from '../hooks/useProducts';
import ProductCard from '../components/ProductCard';
import { EmptyState, ErrorState, ProductGridSkeleton } from '../components/StatusViews';
import { formatCategoryName, formatPrice } from '../utils/formatters';
import './Shop.css';

const PAGE_SIZE = 12;

export default function Shop() {
  const { products, loading, error, retry } = useProducts();
  const [searchParams, setSearchParams] = useSearchParams();

  const selectedCategory = searchParams.get('category') || 'all';
  const searchText = searchParams.get('q') || '';
  const sortBy = searchParams.get('sort') || 'featured';

  const [customMaxPrice, setCustomMaxPrice] = useState(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const categories = useMemo(() => deriveCategories(products), [products]);

  const catalogMaxPrice = useMemo(() => {
    if (products.length === 0) return 2500;
    const highest = Math.max(...products.map((p) => Number(p.price) || 0));
    return Math.max(50, Math.ceil(highest / 50) * 50);
  }, [products]);

  const maxPrice =
    customMaxPrice !== null ? Math.min(customMaxPrice, catalogMaxPrice) : catalogMaxPrice;
  const setMaxPrice = (value) => setCustomMaxPrice(value);

  const updateUrlParams = (nextCategory, nextQuery, nextSort) => {
    const params = new URLSearchParams();
    if (nextCategory && nextCategory !== 'all') params.set('category', nextCategory);
    if (nextQuery?.trim()) params.set('q', nextQuery.trim());
    if (nextSort && nextSort !== 'featured') params.set('sort', nextSort);
    setSearchParams(params, { replace: true });
  };

  const handleCategoryChange = (slug) => {
    setVisibleCount(PAGE_SIZE);
    updateUrlParams(slug, searchText, sortBy);
  };

  const handleSearchChange = (value) => {
    setVisibleCount(PAGE_SIZE);
    updateUrlParams(selectedCategory, value, sortBy);
  };

  const handleSortChange = (value) => {
    updateUrlParams(selectedCategory, searchText, value);
  };

  const handleClearFilters = () => {
    setCustomMaxPrice(null);
    setVisibleCount(PAGE_SIZE);
    setSearchParams({}, { replace: true });
  };

  const filteredProducts = useMemo(() => {
    const needle = searchText.trim().toLowerCase();

    const matches = products.filter((product) => {
      if (selectedCategory !== 'all' && product.category !== selectedCategory) {
        return false;
      }
      if (Number(product.price) > maxPrice) {
        return false;
      }
      if (needle) {
        const haystack = `${product.title} ${product.description} ${product.category} ${
          product.brand || ''
        }`.toLowerCase();
        if (!haystack.includes(needle)) return false;
      }
      return true;
    });

    const sorted = [...matches];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating-desc') {
      sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }

    return sorted;
  }, [products, selectedCategory, maxPrice, searchText, sortBy]);

  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProducts.length;
  const pricePresets = [25, 50, 150, 500].filter((p) => p < catalogMaxPrice);

  return (
    <main className="container">
      <header className="page-header">
        <span className="badge">Shop Collection</span>
        <h1 className="page-header__title">
          {selectedCategory === 'all'
            ? 'All Products'
            : formatCategoryName(selectedCategory)}
        </h1>
        <p className="page-header__subtitle">
          Search, filter by category or price, and sort by value or customer rating.
        </p>
      </header>

      <div className="shop-layout">
        {/* Sidebar Filters */}
        <aside
          className={`shop-sidebar ${mobileFiltersOpen ? 'shop-sidebar--open' : ''}`}
          aria-label="Product filters"
        >
          <div className="shop-sidebar__header">
            <span className="shop-sidebar__title">
              <SlidersHorizontal size={16} />
              Filters
            </span>
            <button type="button" className="shop-reset-btn" onClick={handleClearFilters}>
              Clear All
            </button>
          </div>

          <div className="filter-group">
            <span className="filter-group__label">Category</span>
            <div className="filter-categories">
              <button
                type="button"
                className={`filter-category-btn ${
                  selectedCategory === 'all' ? 'filter-category-btn--active' : ''
                }`}
                onClick={() => handleCategoryChange('all')}
              >
                <span>All Categories</span>
                <span className="filter-category-count">{products.length}</span>
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  className={`filter-category-btn ${
                    selectedCategory === cat.slug ? 'filter-category-btn--active' : ''
                  }`}
                  onClick={() => handleCategoryChange(cat.slug)}
                >
                  <span>{formatCategoryName(cat.slug)}</span>
                  <span className="filter-category-count">{cat.count}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <label htmlFor="price-range" className="filter-group__label">
              Max Price
            </label>
            <div className="price-range-header">
              <span>$0</span>
              <strong>Up to {formatPrice(maxPrice)}</strong>
            </div>
            <input
              id="price-range"
              type="range"
              min="10"
              max={catalogMaxPrice}
              step="10"
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(Number(e.target.value));
                setVisibleCount(PAGE_SIZE);
              }}
              className="price-slider"
            />
            <div className="price-presets">
              {pricePresets.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`price-preset ${maxPrice === preset ? 'price-preset--active' : ''}`}
                  onClick={() => {
                    setMaxPrice(preset);
                    setVisibleCount(PAGE_SIZE);
                  }}
                >
                  Under ${preset}
                </button>
              ))}
              <button
                type="button"
                className={`price-preset ${
                  maxPrice === catalogMaxPrice ? 'price-preset--active' : ''
                }`}
                onClick={() => {
                  setMaxPrice(catalogMaxPrice);
                  setVisibleCount(PAGE_SIZE);
                }}
              >
                Any
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <section>
          <div className="shop-toolbar">
            <div className="shop-search">
              <Search size={16} className="shop-search-icon" />
              <input
                type="search"
                placeholder="Search by name, brand, or category..."
                value={searchText}
                onChange={(e) => handleSearchChange(e.target.value)}
                aria-label="Search products in shop"
              />
            </div>

            <div className="shop-toolbar__right">
              <button
                type="button"
                className="btn btn-secondary shop-mobile-filter-btn"
                onClick={() => setMobileFiltersOpen((prev) => !prev)}
              >
                {mobileFiltersOpen ? <X size={16} /> : <SlidersHorizontal size={16} />}
                {mobileFiltersOpen ? 'Hide Filters' : 'Filters'}
              </button>

              <select
                value={sortBy}
                onChange={(e) => handleSortChange(e.target.value)}
                className="shop-sort"
                aria-label="Sort products"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating-desc">Rating: Highest First</option>
              </select>
            </div>
          </div>

          {!loading && !error && (
            <div className="shop-results-bar">
              <span>
                Showing <strong>{visibleProducts.length}</strong> of{' '}
                <strong>{filteredProducts.length}</strong> products
              </span>
              {(selectedCategory !== 'all' ||
                searchText.trim() ||
                maxPrice < catalogMaxPrice) && (
                <button
                  type="button"
                  className="shop-reset-btn"
                  onClick={handleClearFilters}
                >
                  Reset active filters
                </button>
              )}
            </div>
          )}

          {error ? (
            <ErrorState message={error} onRetry={retry} />
          ) : loading ? (
            <ProductGridSkeleton count={9} />
          ) : filteredProducts.length === 0 ? (
            <EmptyState
              icon={PackageSearch}
              title="No matching products"
              message="Try adjusting your search keywords, category, or max price filter."
              action={
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleClearFilters}
                >
                  Clear All Filters
                </button>
              }
            />
          ) : (
            <>
              <div className="shop-grid">
                {visibleProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              {hasMore && (
                <div className="shop-load-more">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  >
                    Load More Products ({filteredProducts.length - visibleCount} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  );
}
