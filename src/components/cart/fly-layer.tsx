"use client";

import { motion, useReducedMotion } from "framer-motion";
import { create } from "zustand";

type Flight = { id: number; src: string; from: DOMRect; to: DOMRect };
const useFlights = create<{ flights: Flight[] }>(() => ({ flights: [] }));
let nextId = 1;

/** Барааны зургаас сагсны тэмдэг рүү нисэх богино анимац */
export function flyToCart(source: Element | null | undefined, src: string | undefined) {
  const target = [...document.querySelectorAll("[data-cart-target]")].find((el) => el.getClientRects().length);
  if (!source || !target || !src) return;
  useFlights.setState((s) => ({ flights: [...s.flights, { id: nextId++, src, from: source.getBoundingClientRect(), to: target.getBoundingClientRect() }] }));
}

export function FlyLayer() {
  const flights = useFlights((s) => s.flights);
  const reduced = useReducedMotion();
  if (reduced) return null;
  return flights.map((f) => {
    const size = 120;
    const x0 = f.from.left + f.from.width / 2 - size / 2;
    const y0 = Math.max(60, f.from.top + f.from.height / 2 - size / 2);
    return (
      <motion.div
        key={f.id}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[85] overflow-hidden rounded-full border-4 border-blue bg-mist bg-cover bg-center"
        style={{ width: size, height: size, backgroundImage: `url("/_next/image?url=${encodeURIComponent(f.src)}&w=256&q=75")` }}
        initial={{ x: x0, y: y0, scale: 1, opacity: 1 }}
        animate={{ x: f.to.left + f.to.width / 2 - size / 2, y: f.to.top + f.to.height / 2 - size / 2, scale: 0.15, opacity: [1, 1, 0.6] }}
        transition={{ duration: 0.65, ease: [0.5, 0, 0.3, 1], y: { duration: 0.65, ease: [0.2, 0.6, 0.3, 1] } }}
        onAnimationComplete={() => useFlights.setState((s) => ({ flights: s.flights.filter((x) => x.id !== f.id) }))}
      />
    );
  });
}
