import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import * as api from '../api/client';
import type { Cart } from '../types';
import { getErrorMessage } from '../utils';

interface CartContextValue {
  cart: Cart | null;
  count: number;
  loading: boolean;
  error: string | null;
  addItem: (productId: string, quantity?: number) => Promise<void>;
  updateItem: (productId: string, quantity: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  reset: () => void;
  clearError: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = 'techstore.cartId';

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Recharge le panier persistant au démarrage
  useEffect(() => {
    const id = localStorage.getItem(STORAGE_KEY);
    if (!id) return;
    api
      .getCart(id)
      .then(setCart)
      .catch(() => localStorage.removeItem(STORAGE_KEY));
  }, []);

  const ensureCartId = useCallback(async () => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return stored;
    const created = await api.createCart();
    localStorage.setItem(STORAGE_KEY, created.id);
    return created.id;
  }, []);

  const run = useCallback(async (action: (cartId: string) => Promise<Cart>) => {
    setLoading(true);
    setError(null);
    try {
      setCart(await action(await ensureCartId()));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [ensureCartId]);

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      count: cart?.items.reduce((n, i) => n + i.quantity, 0) ?? 0,
      loading,
      error,
      addItem: (productId, quantity = 1) => run((id) => api.addCartItem(id, productId, quantity)),
      updateItem: (productId, quantity) => run((id) => api.updateCartItem(id, productId, quantity)),
      removeItem: (productId) => run((id) => api.removeCartItem(id, productId)),
      reset: () => {
        localStorage.removeItem(STORAGE_KEY);
        setCart(null);
      },
      clearError: () => setError(null),
    }),
    [cart, loading, error, run]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart doit être utilisé dans <CartProvider>');
  return ctx;
}
