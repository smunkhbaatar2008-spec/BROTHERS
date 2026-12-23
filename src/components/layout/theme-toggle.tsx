"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useSyncExternalStore } from "react";
import { MoonIcon, SunIcon } from "@/components/ui/icons";

/** <head>-ийн script хуудас зурагдахаас өмнө ажиллаж, анивчихгүйгээр theme-ийг тавина */
export const THEME_SCRIPT = `try{var t=localStorage.getItem("theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;

const subscribe = (cb: () => void) => {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => mo.disconnect();
};
const isDark = () => document.documentElement.classList.contains("dark");

export function ThemeToggle({ className = "" }: { className?: string }) {
  const dark = useSyncExternalStore(subscribe, isDark, () => false);

  const flip = (e: React.MouseEvent<HTMLButtonElement>) => {
    const next = !isDark();
    const apply = () => {
      document.documentElement.classList.toggle("dark", next);
      try { localStorage.setItem("theme", next ? "dark" : "light"); } catch {}
    };
    // Товчноос тойрог хэлбэрээр шинэ өнгө тархана (View Transitions дэмждэг хөтөч дээр)
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduce) return apply();
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.documentElement.classList.add("theme-vt");
    const vt = document.startViewTransition(apply);
    vt.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 650, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)" },
      );
    });
    vt.finished.finally(() => document.documentElement.classList.remove("theme-vt"));
  };

  return (
    <button type="button" onClick={flip} aria-pressed={dark} aria-label={dark ? "Цайвар горимд шилжих" : "Бараан горимд шилжих"} title={dark ? "Цайвар горим" : "Бараан горим"} className={`icon-btn relative overflow-hidden hover:bg-white/15 ${className}`}>
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span key={dark ? "moon" : "sun"} initial={{ y: 22, rotate: -90, opacity: 0 }} animate={{ y: 0, rotate: 0, opacity: 1 }} exit={{ y: -22, rotate: 90, opacity: 0 }} transition={{ type: "spring", stiffness: 380, damping: 22 }} className="grid place-items-center">
          {dark ? <MoonIcon className="size-[22px]" /> : <SunIcon className="size-6" />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
