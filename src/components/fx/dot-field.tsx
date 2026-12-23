"use client";

import { useRef } from "react";
import { useCanvasLoop, type Frame } from "./use-canvas-loop";

const GAP = 26;
const REACH = 170;

/** Амьсгалах цэгэн тор. Хулганаас цэгүүд дайжиж, томорч, data-near өнгөөр гэрэлтэнэ. */
function setup(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  // data-theme: өнгөө CSS хувьсагчаас (--dot-*) авч, light/dark солигдоход шинэчилнэ
  let { base = "255,255,255", near = "255,255,255" } = canvas.dataset;
  let rest = Number(canvas.dataset.alpha ?? 0.16);
  let brightest = Number(canvas.dataset.max ?? 0.85);
  const read = () => {
    const css = getComputedStyle(canvas);
    const v = (n: string) => css.getPropertyValue(n).trim();
    base = v("--dot-base") || base;
    near = v("--dot-near") || near;
    rest = Number(v("--dot-alpha")) || rest;
    brightest = Number(v("--dot-max")) || brightest;
  };
  const watch = new MutationObserver(read);
  if (canvas.dataset.theme !== undefined) {
    read();
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  }
  return {
    dispose: () => watch.disconnect(),
    draw(f: Frame) {
      ctx.setTransform(f.dpr, 0, 0, f.dpr, 0, 0);
      ctx.clearRect(0, 0, f.width, f.height);
      const ox = (f.width % GAP) / 2;
      const oy = (f.height % GAP) / 2;
      const lit: number[] = [];
      // Ойролцоо тодролтой цэгүүдийг 4 бүлэг болгож нэг дор зурна
      const groups: Path2D[] = Array.from({ length: 4 }, () => new Path2D());
      for (let y = oy; y <= f.height; y += GAP)
        for (let x = ox; x <= f.width; x += GAP) {
          const dx = x - f.x;
          const dy = y - f.y;
          const d = Math.hypot(dx, dy);
          const pull = d < REACH ? (1 - d / REACH) ** 2 * f.inside : 0;
          if (pull > 0.01) {
            lit.push(x + (dx / (d || 1)) * pull * 16, y + (dy / (d || 1)) * pull * 16, pull);
            continue;
          }
          const wave = Math.sin(x * 0.011 + f.time * 0.9) + Math.sin(y * 0.017 - f.time * 0.7 + x * 0.004);
          const g = groups[Math.max(0, Math.min(3, Math.floor(wave + 2)))];
          g.moveTo(x + 1.3, y);
          g.arc(x, y, 1.3, 0, 6.3);
        }
      groups.forEach((g, i) => {
        ctx.fillStyle = `rgba(${base},${rest * (0.35 + i * 0.4)})`;
        ctx.fill(g);
      });
      for (let i = 0; i < lit.length; i += 3) {
        ctx.fillStyle = `rgba(${near},${Math.min(brightest, rest + lit[i + 2])})`;
        ctx.beginPath();
        ctx.arc(lit[i], lit[i + 1], 1.3 + lit[i + 2] * 3.4, 0, 6.3);
        ctx.fill();
      }
    },
  };
}

type Props = { tone?: "light" | "blue" | "paper"; className?: string };
const TONES = {
  light: { "data-base": "255,255,255", "data-near": "122,143,255", "data-alpha": "0.17", "data-max": "0.7" },
  blue: { "data-base": "255,255,255", "data-near": "255,255,255", "data-alpha": "0.3", "data-max": "0.85" },
  paper: { "data-theme": "" },
};

export function DotField({ tone = "light", className = "absolute inset-0" }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  useCanvasLoop(ref, setup);
  return <canvas ref={ref} {...TONES[tone]} aria-hidden="true" className={`pointer-events-none size-full ${className}`} />;
}
