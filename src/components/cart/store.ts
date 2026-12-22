"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { MAX_QTY } from "@/config/shop";

export type CartLine = { variantId: string; quantity: number };
type CartState = {
  lines: CartLine[];
  coupon: string;
  add: (variantId: string, quantity: number) => boolean;
  setQuantity: (variantId: string, quantity: number) => void;
  remove: (variantIds: string[]) => void;
  setCoupon: (code: string) => void;
  clear: () => void;
};

/** Зөвхөн variantId ба тоог хадгална. Үнийг сервер тооцно. */
export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      coupon: "",
      add(variantId, quantity) {
        const current = get().lines.find((l) => l.variantId === variantId)?.quantity ?? 0;
        const next = Math.min(current + quantity, MAX_QTY);
        if (next <= current) return false;
        set((s) => ({ lines: current ? s.lines.map((l) => (l.variantId === variantId ? { ...l, quantity: next } : l)) : [...s.lines, { variantId, quantity: next }] }));
        return true;
      },
      setQuantity: (variantId, quantity) =>
        set((s) => ({ lines: s.lines.map((l) => (l.variantId === variantId ? { ...l, quantity: Math.max(1, Math.min(MAX_QTY, quantity)) } : l)) })),
      remove: (ids) => set((s) => ({ lines: s.lines.filter((l) => !ids.includes(l.variantId)) })),
      setCoupon: (coupon) => set({ coupon }),
      clear: () => set({ lines: [], coupon: "" }),
    }),
    { name: "brothers-cart", version: 1, partialize: ({ lines, coupon }) => ({ lines, coupon }) },
  ),
);

const noop = () => () => {};
/** localStorage уншигдсаны дараа true: сервер ба клиентийн HTML зөрөхөөс сэргийлнэ */
export const useMounted = () => useSyncExternalStore(noop, () => true, () => false);

export const useCartCount = () => {
  const count = useCart((s) => s.lines.reduce((n, l) => n + l.quantity, 0));
  return useMounted() ? count : 0;
};
