"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  priceKobo: number;
  image: string;
  selectedVariant?: string | null;
  qty: number;
}

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  addItem: (item: Omit<CartItem, "qty">, qty?: number) => void;
  updateQty: (productId: string, selectedVariant: string | null | undefined, qty: number) => void;
  removeItem: (productId: string, selectedVariant?: string | null) => void;
  clearCart: () => void;
  totalItems: number;
  subtotalKobo: number;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "webnix_store_cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items, hydrated]);

  const addItem = (item: Omit<CartItem, "qty">, qty = 1) => {
    setItems((prev) => {
      const idx = prev.findIndex(
        (i) =>
          i.productId === item.productId &&
          (i.selectedVariant || null) === (item.selectedVariant || null)
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + qty };
        return next;
      }
      return [...prev, { ...item, qty }];
    });
    setIsOpen(true);
  };

  const updateQty = (
    productId: string,
    selectedVariant: string | null | undefined,
    qty: number
  ) => {
    if (qty <= 0) {
      removeItem(productId, selectedVariant);
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.productId === productId &&
        (i.selectedVariant || null) === (selectedVariant || null)
          ? { ...i, qty }
          : i
      )
    );
  };

  const removeItem = (productId: string, selectedVariant?: string | null) => {
    setItems((prev) =>
      prev.filter(
        (i) =>
          !(
            i.productId === productId &&
            (i.selectedVariant || null) === (selectedVariant || null)
          )
      )
    );
  };

  const clearCart = () => setItems([]);

  const totalItems = items.reduce((sum, i) => sum + i.qty, 0);
  const subtotalKobo = items.reduce((sum, i) => sum + i.priceKobo * i.qty, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        setIsOpen,
        addItem,
        updateQty,
        removeItem,
        clearCart,
        totalItems,
        subtotalKobo,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
