"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Component, useEffect, useRef, useState, useSyncExternalStore } from "react";

import { spin } from "./spin";

const HeroScene = dynamic(() => import("./hero-scene"), { ssr: false });

const REDUCED = "(prefers-reduced-motion: reduce)";
let webgl: boolean | undefined;
function hasWebGL() {
  if (webgl === undefined) {
    try {
      const gl = document.createElement("canvas").getContext("webgl2");
      webgl = Boolean(gl);
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      webgl = false;
    }
  }
  return webgl;
}
const subscribe = (cb: () => void) => {
  const m = matchMedia(REDUCED);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

/** 3D хэсэг ямар нэг шалтгаанаар унавал зургаа үлдээнэ */
class Guard extends Component<{ children: React.ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError = () => ({ failed: true });
  componentDidCatch() { this.props.onFail(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export function HeroVisual() {
  const box = useRef<HTMLDivElement>(null);
  const can3D = useSyncExternalStore(subscribe, () => !matchMedia(REDUCED).matches && hasWebGL(), () => false);
  const [idle, setIdle] = useState(false);
  const [visible, setVisible] = useState(true);
  const [ready, setReady] = useState(false);

  // Текст, зураг гарсны дараа л three.js-ийг татна
  useEffect(() => {
    if ("requestIdleCallback" in window) {
      const id = requestIdleCallback(() => setIdle(true), { timeout: 1500 });
      return () => cancelIdleCallback(id);
    }
    const id = setTimeout(() => setIdle(true), 400);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    if (box.current) io.observe(box.current);
    return () => io.disconnect();
  }, []);

  const drag = useRef({ x: 0, t: 0 });
  const onDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    spin.dragging = true;
    spin.velocity = 0;
    drag.current = { x: e.clientX, t: e.timeStamp };
  };
  const onMove = (e: React.PointerEvent) => {
    if (!spin.dragging) return;
    const delta = (e.clientX - drag.current.x) * 0.012;
    const dt = Math.max((e.timeStamp - drag.current.t) / 1000, 0.008);
    spin.angle += delta;
    spin.velocity = Math.max(-14, Math.min(14, delta / dt));
    drag.current = { x: e.clientX, t: e.timeStamp };
  };
  const onUp = () => { spin.dragging = false; };

  const show3D = can3D && idle;
  return (
    <div ref={box} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} className={`relative size-full touch-pan-y select-none ${show3D && ready ? "cursor-grab active:cursor-grabbing" : ""}`} role="img" aria-label="Хоорондоо сүлжилдсэн цагаан, хөх хоёр холбоос">
      <Image src="/images/hero-links.webp" alt="" fill priority sizes="(min-width: 1024px) 45vw, 100vw" className={`object-contain transition-opacity duration-700 ${show3D && ready ? "opacity-0" : ""}`} />
      {show3D && (
        <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? "" : "opacity-0"}`}>
          <Guard onFail={() => setReady(false)}>
            <HeroScene active={visible} onReady={() => setReady(true)} />
          </Guard>
        </div>
      )}
    </div>
  );
}
