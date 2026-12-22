"use client";

import { useEffect } from "react";

/** .spot ангитай элемент бүрт хулганы байрлалыг --mx, --my болгож өгнө (гэрлийг нь globals.css зурна) */
export function PointerGlow() {
  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      for (let el = (e.target as Element).closest<HTMLElement>(".spot"); el; el = el.parentElement?.closest<HTMLElement>(".spot") ?? null) {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      }
    };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, []);
  return null;
}
