import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getProductImage } from '../utils/formatters';

const CartContext = createContext(null);
const CART_STORAGE_KEY = 'shopease_cart_v1';

function loadInitialCart() {
  try {
    const saved = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(loadInitialCart);

  // Sync cart changes to localStorage automatically
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }, [cartItems]);

  const addToCart = useCallback((product, quantity = 1) => {
    if (!product || !product.id) return;
    const safeQty = Math.max(1, Number(quantity) || 1);
    const maxStock = product.stock > 0 ? product.stock : 99;

    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: Math.min(item.quantity + safeQty, maxStock) }
            : item
        );
      }

      return [
        ...prev,
        {
          id: product.id,
          title: product.title,
          price: Number(product.price) || 0,
          discountPercentage: Number(product.discountPercentage) || 0,
          thumbnail: getProductImage(product),
          category: product.category || 'general',
          brand: product.brand || 'ShopEase Select',
          stock: maxStock,
          quantity: Math.min(safeQty, maxStock),
        },
      ];
    });
  }, []);

  const removeFromCart = useCallback((productId) => {
    setCartItems((prev) => prev.filter((item) => item.id !== productId));
  }, []);

  const updateQuantity = useCallback((productId, nextQuantity) => {
    const qty = Number(nextQuantity);
    if (qty <= 0) {
      setCartItems((prev) => prev.filter((item) => item.id !== productId));
      return;
    }

    setCartItems((prev) =>
      prev.map((item) => {
        if (item.id !== productId) return item;
        const maxStock = item.stock > 0 ? item.stock : 99;
        return { ...item, quantity: Math.min(qty, maxStock) };
      })
    );
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const totals = useMemo(() => {
    const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = subtotal === 0 ? 0 : subtotal >= 75 ? 0 : 7.99;
    const tax = subtotal * 0.08;
    const total = subtotal + shipping + tax;

    return { itemCount, subtotal, shipping, tax, total };
  }, [cartItems]);

  const value = useMemo(
    () => ({
      cartItems,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      cartCount: totals.itemCount,
      subtotal: totals.subtotal,
      shipping: totals.shipping,
      tax: totals.tax,
      total: totals.total,
    }),
    [cartItems, addToCart, removeFromCart, updateQuantity, clearCart, totals]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
