"use client";

import { useEffect, useState } from "react";

/** Хуудас бүрэн ачаалагдах бүрт нэг удаа тоглоно. Сайт дотор буцаж ирэхэд дахин гарахгүй. */
let played = false;

const WORD = "BROTHERS";
const TOTAL = 4300; // ms: globals.css-ийн .intro хугацаатай таарна
const SKIP = 700;

/**
 * Нээлтийн дэлгэц: дэвсгэр нь хөх → ягаан туяа → бараан болж солигдон,
 * BROTHERS үсэг нэг нэгээрээ эргэж гарч ирээд, хүрээнээсээ дүүрч, дээш арчигдан нүүр хуудсыг нээнэ.
 * Хөдөлгөөн бүгд CSS дээр: JS ажиллахгүй байсан ч өөрөө алга болно.
 */
export function Intro() {
  // off: энэ удаа тоглохгүй. done: тоглож дууссан (hero-ийн хойшлуулалт хэвээр үлдэнэ)
  const [phase, setPhase] = useState<"play" | "skip" | "done" | "off">(() => (played ? "off" : "play"));

  useEffect(() => {
    if (phase === "done" || phase === "off") return;
    played = true;
    // Хөдөлгөөн багасгах горимд CSS нь intro-г нууна, энд зөвхөн DOM-оос авна
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = setTimeout(() => setPhase("off"), 0);
      return () => clearTimeout(id);
    }
    const html = document.documentElement;
    html.style.overflow = "hidden";
    // Алгасвал hero шууд харагдсан тул хойшлуулалтыг дахин бүү нэм ("off")
    const id = setTimeout(() => setPhase(phase === "skip" ? "off" : "done"), phase === "skip" ? SKIP : TOTAL);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPhase("skip");
    addEventListener("keydown", onKey);
    return () => {
      clearTimeout(id);
      removeEventListener("keydown", onKey);
      html.style.overflow = "";
    };
  }, [phase]);

  // Hero-ийн гарч ирэх хөдөлгөөнийг intro дуустал хойшлуулна (globals.css: .hero-in)
  const delay = <style>{`:root{--intro-delay:3.25s}`}</style>;
  if (phase === "off") return null;
  if (phase === "done") return delay;
  return (
    <div className={`intro ${phase === "skip" ? "intro-skip" : ""}`} onClick={() => setPhase("skip")}>
      {phase === "play" && delay}
      <div className="intro-bg intro-bg-a" aria-hidden="true" />
      <div className="intro-bg intro-bg-b" aria-hidden="true" />
      <div className="intro-bg intro-bg-c" aria-hidden="true" />
      <div className="intro-grain" aria-hidden="true" />

      <div className="intro-stage">
        <svg viewBox="-27 -20 54 40" className="intro-mark" fill="none" strokeWidth="4" aria-hidden="true">
          <g transform="rotate(-24)">
            <rect x="-23" y="-9.5" width="29" height="19" rx="9.5" stroke="#fff" pathLength={1} />
            <rect x="-6" y="-9.5" width="29" height="19" rx="9.5" stroke="#7d90ff" pathLength={1} />
          </g>
        </svg>
        <p className="intro-word display">
          <span className="sr-only">{WORD}</span>
          {[...WORD].map((c, i) => (
            <span key={i} aria-hidden="true" className="intro-l" style={{ "--i": i } as React.CSSProperties} data-c={c}>{c}</span>
          ))}
        </p>
        <span className="intro-rule" aria-hidden="true" />
        <p className="intro-tag">Ах дүүс шиг салшгүй</p>
      </div>

      <span className="intro-count" aria-hidden="true" />
      <button type="button" className="intro-skip-btn" onClick={(e) => { e.stopPropagation(); setPhase("skip"); }}>
        Алгасах
      </button>
    </div>
  );
}
