import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const AuthContext = createContext(null);
const USER_STORAGE_KEY = 'shopease_demo_user_v1';
const ORDERS_STORAGE_KEY = 'shopease_demo_orders_v1';

const DEFAULT_DEMO_USER = null;

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function AuthProvider({ children }) {
  // Frontend-only demonstration auth state (no backend or real passwords stored)
  const [user, setUser] = useState(() => readStorage(USER_STORAGE_KEY, DEFAULT_DEMO_USER));
  const [orders, setOrders] = useState(() => readStorage(ORDERS_STORAGE_KEY, []));

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(USER_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage errors
    }
  }, [orders]);

  const loginDemo = useCallback(({ email, name }) => {
    const derivedName =
      name?.trim() ||
      email
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());

    setUser({
      name: derivedName || 'Alex Morgan',
      email: email.trim(),
      memberSince: new Date().toISOString(),
      tier: 'ShopEase Member',
    });
  }, []);

  const signupDemo = useCallback(({ fullName, email }) => {
    setUser({
      name: fullName.trim(),
      email: email.trim(),
      memberSince: new Date().toISOString(),
      tier: 'ShopEase Member',
    });
  }, []);

  const logoutDemo = useCallback(() => {
    setUser(null);
  }, []);

  const addOrder = useCallback((order) => {
    setOrders((prev) => [order, ...prev]);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      orders,
      loginDemo,
      signupDemo,
      logoutDemo,
      addOrder,
    }),
    [user, orders, loginDemo, signupDemo, logoutDemo, addOrder]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
