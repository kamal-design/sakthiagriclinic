"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { CartItem, Language, PackOption, Product } from "@/lib/types";

interface AppContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  cart: CartItem[];
  addToCart: (product: Product, pack: PackOption, qty?: number) => void;
  updateQty: (productId: string, packId: string, qty: number) => void;
  removeFromCart: (productId: string, packId: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotal: number;
  isOnline: boolean;
  lastToast: string | null;
  dismissToast: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const CART_KEY = "sac_cart_v1";
const LANG_KEY = "sac_lang_v1";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>("en");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [lastToast, setLastToast] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem(LANG_KEY);
      if (savedLang === "en" || savedLang === "ta") {
        setLangState(savedLang);
      }
      const savedCart = localStorage.getItem(CART_KEY);
      if (savedCart) {
        setCart(JSON.parse(savedCart));
      }
    } catch {
      // Ignore storage errors in restricted modes
    }
    setHydrated(true);

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    setIsOnline(typeof navigator !== "undefined" ? navigator.onLine : true);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart, hydrated]);

  const setLang = (next: Language) => {
    setLangState(next);
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {
      // ignore
    }
  };

  const toggleLang = () => setLang(lang === "en" ? "ta" : "en");

  const showToast = (msg: string) => {
    setLastToast(msg);
    setTimeout(() => {
      setLastToast((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const addToCart = (product: Product, pack: PackOption, qty = 1) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (i) => i.product.id === product.id && i.pack.id === pack.id
      );
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + qty };
        return copy;
      }
      return [...prev, { product, pack, quantity: qty }];
    });
    showToast(
      lang === "en"
        ? `Added ${product.name.en} (${pack.label})`
        : `${product.name.ta} (${pack.label}) சேர்க்கப்பட்டது`
    );
  };

  const updateQty = (productId: string, packId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(productId, packId);
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.product.id === productId && i.pack.id === packId
          ? { ...i, quantity: qty }
          : i
      )
    );
  };

  const removeFromCart = (productId: string, packId: string) => {
    setCart((prev) =>
      prev.filter((i) => !(i.product.id === productId && i.pack.id === packId))
    );
  };

  const clearCart = () => setCart([]);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = cart.reduce(
    (acc, item) => acc + item.pack.price * item.quantity,
    0
  );

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        cart,
        addToCart,
        updateQty,
        removeFromCart,
        clearCart,
        cartCount,
        cartTotal,
        isOnline,
        lastToast,
        dismissToast: () => setLastToast(null),
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProviders");
  return ctx;
}
