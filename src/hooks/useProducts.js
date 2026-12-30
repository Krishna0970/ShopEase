import { useEffect, useState } from 'react';

const API_BASE = 'https://dummyjson.com/products';

// Simple in-memory cache so navigating between Home, Shop, and Categories feels instant
let cachedProducts = null;
let cachedRequest = null;

/**
 * Fetch all products from DummyJSON API with in-memory caching, loading, and error handling.
 */
export function useProducts() {
  const [products, setProducts] = useState(cachedProducts || []);
  const [loading, setLoading] = useState(!cachedProducts);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      if (cachedProducts && reloadKey === 0) {
        setProducts(cachedProducts);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        if (!cachedRequest || reloadKey > 0) {
          cachedRequest = fetch(`${API_BASE}?limit=100`).then(async (res) => {
            if (!res.ok) {
              throw new Error(`Unable to load products (HTTP ${res.status}).`);
            }
            const data = await res.json();
            return Array.isArray(data.products) ? data.products : [];
          });
        }

        const list = await cachedRequest;
        cachedProducts = list;
        if (active) {
          setProducts(list);
        }
      } catch (err) {
        cachedRequest = null;
        if (active) {
          setError(err.message || 'Something went wrong while fetching products.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadProducts();
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const retry = () => {
    cachedProducts = null;
    cachedRequest = null;
    setReloadKey((k) => k + 1);
  };

  return { products, loading, error, retry };
}

/**
 * Fetch a single product by ID (checks cache first for fast navigation, then falls back to API).
 */
export function useProduct(productId) {
  const cachedMatch = cachedProducts?.find((p) => String(p.id) === String(productId)) || null;
  const [product, setProduct] = useState(cachedMatch);
  const [loading, setLoading] = useState(!cachedMatch);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      if (!productId) return;

      const fromCache = cachedProducts?.find((p) => String(p.id) === String(productId));
      if (fromCache) {
        setProduct(fromCache);
        setLoading(false);
        setError(null);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const res = await fetch(`${API_BASE}/${productId}`);
        if (!res.ok) {
          throw new Error(
            res.status === 404
              ? 'This product could not be found.'
              : `Failed to load product details (HTTP ${res.status}).`
          );
        }
        const data = await res.json();
        if (active) {
          setProduct(data);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load product details right now.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadProduct();
    return () => {
      active = false;
    };
  }, [productId]);

  return { product, loading, error };
}

/**
 * Derive rich category objects (slug, label, count, representative image) from the products array.
 */
export function deriveCategories(products) {
  const map = new Map();

  for (const product of products) {
    if (!product.category) continue;
    const existing = map.get(product.category);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(product.category, {
        slug: product.category,
        count: 1,
        image: product.thumbnail || product.images?.[0] || '',
        samplePrice: product.price,
      });
    }
  }

  return Array.from(map.values()).sort((a, b) => a.slug.localeCompare(b.slug));
}
