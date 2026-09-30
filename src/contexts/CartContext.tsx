import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { CartItem, Product } from "../types";

const CART_KEY = "dn_cart";

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  cartPulse: boolean;
  addItem: (product: Product, quantity?: number) => { success: boolean; message?: string };
  updateQuantity: (productId: number, quantity: number) => void;
  removeItem: (productId: number) => void;
  clearCart: () => void;
  validateAndUpdateItems: (currentProducts: Product[]) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadCart);
  const [cartPulse, setCartPulse] = useState(false);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = useCallback((product: Product, quantity = 1) => {
    if (quantity > product.stock) {
      return { success: false, message: `Stok tidak mencukupi. Maksimal ${product.stock} item.` };
    }

    setItems((current) => {
      const existing = current.find((item) => item.product.id === product.id);

      if (existing) {
        const nextQuantity = Math.min(existing.quantity + quantity, product.stock);
        if (existing.quantity + quantity > product.stock) {
          return current;
        }
        return current.map((item) =>
          item.product.id === product.id ? { ...item, product, quantity: nextQuantity } : item,
        );
      }

      return [...current, { product, quantity: Math.min(quantity, product.stock) }];
    });
    
    // Trigger cart animation
    setCartPulse(true);
    setTimeout(() => setCartPulse(false), 600);
    
    return { success: true };
  }, []);

  const updateQuantity = useCallback((productId: number, quantity: number) => {
    setItems((current) =>
      quantity <= 0
        ? current.filter((item) => item.product.id !== productId)
        : current.map((item) =>
            item.product.id === productId
              ? { ...item, quantity: Math.min(quantity, item.product.stock) }
              : item,
          ),
    );
  }, []);

  const removeItem = useCallback((productId: number) => {
    setItems((current) => current.filter((item) => item.product.id !== productId));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const validateAndUpdateItems = useCallback((currentProducts: Product[]) => {
    setItems((current) => {
      return current
        .map((item) => {
          const product = currentProducts.find((p) => p.id === item.product.id);
          if (!product) return null;
          if (product.stock === 0) return null;
          return {
            ...item,
            product,
            quantity: Math.min(item.quantity, product.stock),
          };
        })
        .filter((item): item is CartItem => item !== null);
    });
  }, []);

  const { totalItems, totalPrice } = useMemo(() => {
    return items.reduce(
      (acc, item) => ({
        totalItems: acc.totalItems + item.quantity,
        totalPrice: acc.totalPrice + parseFloat(item.product.price) * item.quantity,
      }),
      { totalItems: 0, totalPrice: 0 },
    );
  }, [items]);

  const value = useMemo(
    () => ({ items, totalItems, totalPrice, cartPulse, addItem, updateQuantity, removeItem, clearCart, validateAndUpdateItems }),
    [items, totalItems, totalPrice, cartPulse, addItem, updateQuantity, removeItem, clearCart, validateAndUpdateItems],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }

  return context;
}
