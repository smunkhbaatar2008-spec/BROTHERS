"use client";

import { useState } from "react";
import { formatPrice } from "@/lib/format";
import type { Dashboard } from "@/server/stats";
import { ChartTable, short } from "./chart-parts";

/** Тэнхлэгийн дээд утгыг бүхэл тоогоор дугуйлна */
function scale(max: number) {
  const raw = Math.max(max, 3) / 3;
  const base = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map((m) => m * base).find((s) => s >= raw) ?? raw;
  return { step, top: step * 3 };
}

/** Захиалгын дүн: энэ хугацаа ба өмнөх ижил хугацаа */
export function SalesArea({ days, comparable }: { days: Dashboard["days"]; comparable: boolean }) {
  const [active, setActive] = useState<number | null>(null);
  const { step, top } = scale(Math.max(...days.flatMap((d) => [d.total, comparable ? d.previous : 0])));
  const last = days.length - 1;
  const x = (i: number) => (i / last) * 100;
  const y = (v: number) => 100 - (v / top) * 100;
  const line = (key: "total" | "previous") => days.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(2)} ${y(d[key]).toFixed(2)}`).join("");
  const every = Math.ceil(days.length / 6);
  const current = days[active ?? last];
  const shown = active === null ? null : days[active];
  const clamp = (i: number) => Math.max(0, Math.min(last, i));
  return (
    <div>
      <ul className="mb-5 flex flex-wrap gap-x-5 gap-y-1 text-sm text-white/85">
        <li className="flex items-center gap-2"><span className="h-0.5 w-5 bg-[#7d90ff]" />Энэ хугацаа</li>
        {comparable && <li className="flex items-center gap-2"><span className="h-0.5 w-5 bg-[#767b8a]" />Өмнөх {days.length} хоног</li>}
      </ul>
      <div
        className="relative ml-14 mr-2 h-60 touch-pan-y rounded"
        tabIndex={0}
        role="slider"
        aria-label="Өдөр тутмын захиалгын дүн. Сум товчоор өдрөө сонгоно"
        aria-valuemin={1}
        aria-valuemax={days.length}
        aria-valuenow={(active ?? last) + 1}
        aria-valuetext={`${current.label}: ${formatPrice(current.total)}, ${current.count} захиалга`}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setActive(clamp(Math.round(((e.clientX - r.left) / r.width) * last)));
        }}
        onPointerLeave={() => setActive(null)}
        onFocus={() => setActive((a) => a ?? last)}
        onBlur={() => setActive(null)}
        onKeyDown={(e) => {
          const move = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
          if (!move) return;
          e.preventDefault();
          setActive((a) => clamp((a ?? last) + move));
        }}
      >
        {[0, 1, 2, 3].map((n) => (
          <div key={n} className={`absolute inset-x-0 border-t ${n ? "border-white/10" : "border-white/35"}`} style={{ bottom: `${(n / 3) * 100}%` }}>
            <span className="absolute right-full mr-2.5 -translate-y-1/2 whitespace-nowrap text-xs text-white/75 tabular-nums">{short(n * step)}</span>
          </div>
        ))}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id="sales-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#4a62ff" stopOpacity="0.38" />
              <stop offset="1" stopColor="#4a62ff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={`${line("total")}L100 100L0 100Z`} fill="url(#sales-fill)" className="dash-fade" />
          {comparable && <path d={line("previous")} fill="none" stroke="#767b8a" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />}
          <path d={line("total")} fill="none" stroke="#7d90ff" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" className="dash-fade" />
        </svg>
        {shown && active !== null && (
          <>
            <span className="pointer-events-none absolute inset-y-0 w-px bg-white/50" style={{ left: `${x(active)}%` }} />
            <span className="pointer-events-none absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#7d90ff] ring-2 ring-ink" style={{ left: `${x(active)}%`, top: `${y(shown.total)}%` }} />
            <div className={`pointer-events-none absolute top-0 z-10 whitespace-nowrap rounded-lg bg-white px-3.5 py-2.5 text-sm text-ink shadow-xl ${active > last / 2 ? "-translate-x-[calc(100%+12px)]" : "translate-x-3"}`} style={{ left: `${x(active)}%` }}>
              <p className="flex items-center gap-2"><span className="h-0.5 w-3.5 bg-[#7d90ff]" /><b className="text-base tabular-nums">{formatPrice(shown.total)}</b></p>
              <p className="text-mute">{shown.label}, {shown.count} захиалга</p>
              {comparable && <p className="mt-1.5 flex items-center gap-2"><span className="h-0.5 w-3.5 bg-[#767b8a]" /><b className="tabular-nums">{formatPrice(shown.previous)}</b><span className="text-mute">{shown.previousLabel}</span></p>}
            </div>
          </>
        )}
      </div>
      <div className="relative ml-14 mr-2 mt-2.5 h-4" aria-hidden="true">
        {days.map((d, i) => (last - i) % every === 0 && (
          <span key={d.label} className={`absolute whitespace-nowrap text-xs text-white/75 tabular-nums ${((last - i) / every) % 2 ? "max-sm:hidden" : ""} ${i === last ? "-translate-x-full" : i === 0 ? "" : "-translate-x-1/2"}`} style={{ left: `${x(i)}%` }}>{d.label}</span>
        ))}
      </div>
      <ChartTable dark head={["Өдөр", "Захиалга", "Дүн", ...(comparable ? ["Өмнөх хугацаанд"] : [])]} rows={days.map((d) => [d.label, d.count, formatPrice(d.total), ...(comparable ? [formatPrice(d.previous)] : [])])} />
    </div>
  );
}
