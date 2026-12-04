"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Product } from "./product-data";

const STORAGE_KEY = "tres-gustavos-cart-v1";

export type CartLine = {
  id: string;
  name: string;
  weight: string;
  price: number;
  grams: number;
  quantity: number;
};

type CartContextValue = {
  items: CartLine[];
  count: number;
  total: number;
  grams: number;
  hydrated: boolean;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  add: (product: Product) => void;
  increment: (id: string) => void;
  decrement: (id: string) => void;
  remove: (id: string) => void;
  clear: () => void;
  quantityFor: (id: string) => number;
};

const CartContext = createContext<CartContextValue | null>(null);

function isCartLine(value: unknown): value is CartLine {
  if (!value || typeof value !== "object") return false;
  const line = value as Record<string, unknown>;
  return (
    typeof line.id === "string" &&
    typeof line.name === "string" &&
    typeof line.weight === "string" &&
    typeof line.price === "number" &&
    typeof line.grams === "number" &&
    typeof line.quantity === "number" &&
    line.quantity > 0
  );
}

function readStoredCart(): CartLine[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isCartLine).map((line) => ({
      ...line,
      quantity: Math.min(Math.max(Math.round(line.quantity), 1), 99),
    }));
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartLine[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setItems((current) => (current.length > 0 ? current : readStoredCart()));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Storage can be unavailable (private mode / quota); the cart still works
      // for the current session.
    }
  }, [items, hydrated]);

  const add = useCallback((product: Product) => {
    setItems((current) => {
      const existing = current.find((line) => line.id === product.index);
      if (existing) {
        return current.map((line) =>
          line.id === product.index
            ? { ...line, quantity: Math.min(line.quantity + 1, 99) }
            : line
        );
      }
      return [
        ...current,
        {
          id: product.index,
          name: product.name,
          weight: product.weight,
          price: product.priceValue,
          grams: product.grams,
          quantity: 1,
        },
      ];
    });
  }, []);

  const increment = useCallback((id: string) => {
    setItems((current) =>
      current.map((line) =>
        line.id === id
          ? { ...line, quantity: Math.min(line.quantity + 1, 99) }
          : line
      )
    );
  }, []);

  const decrement = useCallback((id: string) => {
    setItems((current) =>
      current.flatMap((line) => {
        if (line.id !== id) return [line];
        if (line.quantity <= 1) return [];
        return [{ ...line, quantity: line.quantity - 1 }];
      })
    );
  }, []);

  const remove = useCallback((id: string) => {
    setItems((current) => current.filter((line) => line.id !== id));
  }, []);

  const clear = useCallback(() => setItems([]), []);
  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const summary = useMemo(() => {
    return items.reduce(
      (acc, line) => {
        acc.count += line.quantity;
        acc.total += line.price * line.quantity;
        acc.grams += line.grams * line.quantity;
        return acc;
      },
      { count: 0, total: 0, grams: 0 }
    );
  }, [items]);

  const quantityFor = useCallback(
    (id: string) => items.find((line) => line.id === id)?.quantity ?? 0,
    [items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      count: summary.count,
      total: summary.total,
      grams: summary.grams,
      hydrated,
      isOpen,
      openCart,
      closeCart,
      add,
      increment,
      decrement,
      remove,
      clear,
      quantityFor,
    }),
    [
      items,
      summary,
      hydrated,
      isOpen,
      openCart,
      closeCart,
      add,
      increment,
      decrement,
      remove,
      clear,
      quantityFor,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside a CartProvider");
  }
  return context;
}
