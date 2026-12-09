"use client";
import { createContext, useContext, useEffect, useState } from "react";
import type { CartItem } from "./types";

type CartCtx = {
  items: CartItem[];
  count: number;
  subtotal: number;
  add: (item: CartItem) => void;
  remove: (productId: string, size: string, colour: string) => void;
  setQty: (productId: string, size: string, colour: string, qty: number) => void;
  clear: () => void;
};

const Ctx = createContext<CartCtx | null>(null);
const KEY = "kalu-cart";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {}
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {}
  }, [items]);

  const add: CartCtx["add"] = (item) =>
    setItems((prev) => {
      const i = prev.findIndex(
        (x) => x.productId === item.productId && x.size === item.size && x.colour === item.colour
      );
      if (i >= 0) {
        const copy = [...prev];
        copy[i] = { ...copy[i], quantity: copy[i].quantity + item.quantity };
        return copy;
      }
      return [...prev, item];
    });
  const remove: CartCtx["remove"] = (id, size, colour) =>
    setItems((prev) => prev.filter((x) => !(x.productId === id && x.size === size && x.colour === colour)));
  const setQty: CartCtx["setQty"] = (id, size, colour, qty) =>
    setItems((prev) =>
      qty <= 0
        ? prev.filter((x) => !(x.productId === id && x.size === size && x.colour === colour))
        : prev.map((x) => (x.productId === id && x.size === size && x.colour === colour ? { ...x, quantity: qty } : x))
    );
  const clear = () => setItems([]);
  const subtotal = items.reduce((s, x) => s + x.price * x.quantity, 0);

  return (
    <Ctx.Provider value={{ items, count: items.reduce((s, x) => s + x.quantity, 0), subtotal, add, remove, setQty, clear }}>
      {children}
    </Ctx.Provider>
  );
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be used inside CartProvider");
  return c;
}
