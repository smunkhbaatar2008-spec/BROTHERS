"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Dashboard } from "@/server/stats";
import { ChartTable, percent, short } from "./chart-parts";

/** Ангиллын өнгө: өнгө ялгах чадвар сул хүнд ч ялгарахаар шалгасан дараалал. Сүүлийнх нь «Бусад» */
const SERIES = ["#2340ff", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#9a9eaa"];

/** Шинэ захиалгыг гараар сэргээхгүйгээр минут тутам харуулна */
export function AutoRefresh() {
  const router = useRouter();
  useEffect(() => {
    const id = setInterval(() => !document.hidden && router.refresh(), 60_000);
    return () => clearInterval(id);
  }, [router]);
  return null;
}

/** Ангиллын эзлэх хувь */
export function CategoryDonut({ data }: { data: Dashboard["categories"] }) {
  const [active, setActive] = useState<string | null>(null);
  const total = data.reduce((s, d) => s + d.value, 0);
  const R = 70;
  const C = 2 * Math.PI * R;
  const gap = data.length > 1 ? 3 : 0;
  const shown = data.find((d) => d.name === active);
  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row xl:flex-col">
      <div className="relative size-48 shrink-0">
        <svg viewBox="0 0 180 180" className="size-full -rotate-90" aria-hidden="true">
          {data.map((d, i) => {
            const start = data.slice(0, i).reduce((s, x) => s + x.value, 0) / total;
            return (
              <circle key={d.name} cx="90" cy="90" r={R} fill="none" stroke={SERIES[d.slot]} strokeWidth={shown === d ? 28 : 22} strokeDasharray={`${Math.max(1, (d.value / total) * C - gap)} ${C}`} strokeDashoffset={-start * C} opacity={!shown || shown === d ? 1 : 0.35} onPointerEnter={() => setActive(d.name)} onPointerLeave={() => setActive(null)} className="transition-[stroke-width,opacity] duration-300" />
            );
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
          <span className="text-2xl font-bold">{shown ? `${percent(shown.value, total)}%` : `${short(total)}`}</span>
          <span className="mx-auto max-w-24 text-xs leading-tight text-mute">{shown ? shown.name : "нийт, ₮"}</span>
        </div>
      </div>
      <ul className="w-full min-w-0 flex-1">
        {data.map((d) => (
          <li key={d.name} onPointerEnter={() => setActive(d.name)} onPointerLeave={() => setActive(null)} className={`flex items-center gap-2.5 rounded-md px-2 py-1.5 transition-colors ${shown === d ? "bg-mist" : ""}`}>
            <span className="size-3 shrink-0 rounded-sm" style={{ background: SERIES[d.slot] }} />
            <span className="min-w-0 flex-1 truncate">{d.name}</span>
            <span className="whitespace-nowrap text-sm text-mute tabular-nums">{short(d.value)}</span>
            <b className="w-11 text-right tabular-nums">{percent(d.value, total)}%</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Төвлөрсөн гурван цагираг: биелэлтийн хувь */
export function Rings({ rates }: { rates: Dashboard["rates"] }) {
  const rows = [
    { name: "Төлбөр орсон", note: "захиалгаас", color: "#2340ff", track: "#dfe4ff", r: 78, ...rates.paid },
    { name: "Хүлээлгэн өгсөн", note: "захиалгаас", color: "#00b894", track: "#d3f3ec", r: 57, ...rates.delivered },
    { name: "Дахин худалдан авсан", note: "хүнээс", color: "#f47230", track: "#fde5d9", r: 36, ...rates.repeat },
  ];
  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row">
      <svg viewBox="0 0 180 180" className="size-44 shrink-0 -rotate-90" aria-hidden="true">
        {rows.map((m) => {
          const c = 2 * Math.PI * m.r;
          const share = m.whole ? m.part / m.whole : 0;
          return (
            <g key={m.name} fill="none" strokeWidth="15">
              <circle cx="90" cy="90" r={m.r} stroke={m.track} />
              {share > 0 && <circle cx="90" cy="90" r={m.r} stroke={m.color} strokeLinecap="round" strokeDasharray={`${share * c} ${c}`} className="dash-ring" />}
            </g>
          );
        })}
      </svg>
      <ul className="w-full min-w-0 flex-1 space-y-3.5">
        {rows.map((m) => (
          <li key={m.name} className="flex items-center gap-3">
            <span className="h-9 w-1.5 shrink-0 rounded-full" style={{ background: m.color }} />
            <span className="min-w-0 flex-1 leading-snug"><span className="block font-semibold">{m.name}</span><span className="text-sm text-mute">{m.whole} {m.note} {m.part}</span></span>
            <b className="text-2xl">{percent(m.part, m.whole)}%</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Хэвтээ багана: нэр, утга нь үргэлж харагдана */
export function Bars({ data, unit, images }: { data: { name: string; value: number; image?: string | null }[]; unit: string; images?: boolean }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <ol className="space-y-3.5">
      {data.map((d, i) => (
        <li key={d.name} className="group flex items-center gap-3">
          {images && (
            <span className="relative h-12 w-10 shrink-0 overflow-hidden rounded bg-mist">
              {d.image && <Image src={d.image} alt="" fill sizes="40px" className="object-cover transition-transform duration-500 group-hover:scale-110" />}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="flex justify-between gap-3"><span className="truncate">{d.name}</span><b className="whitespace-nowrap tabular-nums">{d.value}{unit}</b></p>
            <div className="mt-1.5 h-2 rounded-r bg-mist">
              <div className="dash-bar h-full rounded-r bg-blue transition-colors group-hover:bg-blue-deep" style={{ width: `${(d.value / max) * 100}%`, animationDelay: `${i * 70}ms` }} />
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}

const WEEK = ["Даваа", "Мягмар", "Лхагва", "Пүрэв", "Баасан", "Бямба", "Ням"];
const WEEK_SHORT = ["Да", "Мя", "Лх", "Пү", "Ба", "Бя", "Ня"];
const STEPS = ["#eef0f4", "#d3daff", "#a3b1ff", "#6b80ff", "#2340ff", "#14239c"];
const hour = (h: number) => String(h * 3).padStart(2, "0");
const slot = (h: number) => `${hour(h)}–${hour(h + 1)} цаг`;

/** Хэзээ захиалдаг вэ: гараг × цаг */
export function HeatMap({ heat }: { heat: number[][] }) {
  const [active, setActive] = useState<[number, number] | null>(null);
  const max = Math.max(...heat.flat(), 1);
  const peakDay = heat.findIndex((row) => row.includes(max));
  const [d, h] = active ?? [Math.max(0, peakDay), Math.max(0, heat[Math.max(0, peakDay)].indexOf(max))];
  return (
    <div>
      <p className="mb-4"><span className="text-mute">{active ? "" : "Хамгийн идэвхтэй: "}</span><b>{WEEK[d]}, {slot(h)}</b><span className="text-mute">, {heat[d][h]} захиалга</span></p>
      <div className="grid grid-cols-[2rem_repeat(8,minmax(0,1fr))] gap-[3px] sm:grid-cols-[4.5rem_repeat(8,minmax(0,1fr))]" onPointerLeave={() => setActive(null)} aria-hidden="true">
        {heat.flatMap((row, di) => [
          <span key={`d${di}`} className="self-center text-sm text-mute"><span className="sm:hidden">{WEEK_SHORT[di]}</span><span className="max-sm:hidden">{WEEK[di]}</span></span>,
          ...row.map((v, hi) => (
            <span key={`${di}-${hi}`} onPointerEnter={() => setActive([di, hi])} onPointerDown={() => setActive([di, hi])} className={`h-8 rounded xl:h-11 ${d === di && h === hi ? "ring-2 ring-ink ring-offset-1" : ""}`} style={{ background: STEPS[v ? Math.ceil((v / max) * 5) : 0] }} />
          )),
        ])}
        <span />
        {heat[0].map((_, i) => <span key={i} className="pt-1 text-xs text-mute tabular-nums">{hour(i)}</span>)}
      </div>
      <div className="mt-4 flex items-center gap-1.5 text-sm text-mute" aria-hidden="true">Цөөн{STEPS.map((c) => <span key={c} className="h-3 w-5 rounded-sm" style={{ background: c }} />)}Олон</div>
      <ChartTable head={["Гараг", ...heat[0].map((_, i) => slot(i))]} rows={heat.map((r, i) => [WEEK[i], ...r])} />
    </div>
  );
}
