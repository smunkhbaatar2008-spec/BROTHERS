"use client";

import { useEffect, type RefObject } from "react";

export type Frame = { time: number; dt: number; width: number; height: number; dpr: number; x: number; y: number; inside: number };
type Setup = (canvas: HTMLCanvasElement) => { draw: (f: Frame) => void; dispose?: () => void } | null;

/**
 * Дэвсгэрийн canvas-уудын нийтлэг давталт: зөвхөн дэлгэцэд харагдаж байхад ажиллана,
 * хулганы байрлалыг зөөлөн дагуулна (inside: 0–1), хөдөлгөөн багасгах горимд нэг л зураг зурна.
 */
export function useCanvasLoop(ref: RefObject<HTMLCanvasElement | null>, setup: Setup, maxDpr = 1.5) {
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const layer = setup(canvas);
    if (!layer) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const f: Frame = { time: 0, dt: 0, width: 1, height: 1, dpr: 1, x: 0, y: 0, inside: 0 };
    const mouse = { x: 0, y: 0, on: false, seen: false };
    let raf = 0;
    let last = 0;
    let visible = false;

    const tick = (now: number) => {
      raf = 0;
      f.dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
      last = now;
      f.time += f.dt;
      const r = canvas.getBoundingClientRect();
      const mx = mouse.x - r.left;
      const my = mouse.y - r.top;
      const over = mouse.on && mx >= 0 && my >= 0 && mx <= r.width && my <= r.height;
      const k = 1 - Math.exp(-7 * f.dt);
      if (over && f.inside < 0.02) {
        f.x = mx;
        f.y = my;
      } else if (over) {
        f.x += (mx - f.x) * k;
        f.y += (my - f.y) * k;
      }
      f.inside += ((over ? 1 : 0) - f.inside) * (1 - Math.exp(-4 * f.dt));
      layer.draw(f);
      schedule();
    };
    const schedule = () => {
      if (!raf && visible && !motion.matches && !document.hidden) raf = requestAnimationFrame(tick);
    };
    const still = () => {
      if (motion.matches) layer.draw({ ...f, time: 8, inside: 0 });
      else {
        last = 0;
        schedule();
      }
    };
    const resize = new ResizeObserver(() => {
      f.width = canvas.clientWidth;
      f.height = canvas.clientHeight;
      f.dpr = Math.min(devicePixelRatio || 1, maxDpr);
      canvas.width = Math.max(1, Math.round(f.width * f.dpr));
      canvas.height = Math.max(1, Math.round(f.height * f.dpr));
      layer.draw(motion.matches ? { ...f, time: 8 } : f);
    });
    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) still();
      else {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    const move = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.on = true;
    };
    const out = (e: PointerEvent) => {
      if (e.type === "pointerleave" || e.pointerType !== "mouse") mouse.on = false;
    };
    resize.observe(canvas);
    seen.observe(canvas);
    motion.addEventListener("change", still);
    document.addEventListener("visibilitychange", still);
    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerdown", move, { passive: true });
    addEventListener("pointerup", out);
    addEventListener("pointercancel", out);
    document.documentElement.addEventListener("pointerleave", out);
    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      seen.disconnect();
      motion.removeEventListener("change", still);
      document.removeEventListener("visibilitychange", still);
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", move);
      removeEventListener("pointerup", out);
      removeEventListener("pointercancel", out);
      document.documentElement.removeEventListener("pointerleave", out);
      layer.dispose?.();
    };
    // setup нь модулийн түвшний тогтмол функц
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
