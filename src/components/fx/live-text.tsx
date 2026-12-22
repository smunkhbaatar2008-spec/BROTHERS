"use client";

import { useEffect, useRef } from "react";

/** Үсэг бүр хулгана ойртоход өргөгдөж, хөх туяатай болно. Дэлгэц уншигчид бүтэн үгээр нь уншина. */
export function LiveText({ lines }: { lines: string[] }) {
  const root = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el || !matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    const letters = [...el.querySelectorAll<HTMLElement>("[data-l]")];
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const box = el.getBoundingClientRect();
        const reach = box.height * 0.75;
        const centers = letters.map((l) => [box.left + l.offsetLeft + l.offsetWidth / 2, box.top + l.offsetTop + l.offsetHeight / 2]);
        letters.forEach((l, i) => {
          const near = Math.max(0, 1 - Math.hypot(e.clientX - centers[i][0], e.clientY - centers[i][1]) / reach);
          l.style.transform = near ? `translateY(${-near * 9}%) rotate(${(centers[i][0] - e.clientX) * near * 0.03}deg)` : "";
          l.style.color = near ? `color-mix(in oklab, #7d90ff ${Math.round(near * 100)}%, #fff)` : "";
        });
      });
    };
    addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", move);
    };
  }, []);
  return (
    <>
      <span className="sr-only">{lines.join(" ")}</span>
      <span ref={root} aria-hidden="true" className="relative block">
        {lines.map((line) => (
          <span key={line} className="block whitespace-nowrap">
            {[...line].map((c, i) => (c === " " ? " " : <span key={i} data-l className="inline-block transition-[transform,color] duration-200 ease-out">{c}</span>))}
          </span>
        ))}
      </span>
    </>
  );
}
