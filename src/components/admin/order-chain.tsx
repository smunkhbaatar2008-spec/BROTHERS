import Link from "next/link";
import { ORDER_STATUS_LABEL, type OrderStatus } from "@/lib/constants";
import { percent } from "./chart-parts";

const W = 196;
const H = 108;
const T = 20;
const STEP = 152;
const PAD = 3;

/** Захиалгын явц брэндийн сүлжилдсэн холбоосоор. Захиалгатай үе нь хөх, хоосон нь саарал. */
export function OrderChain({ data }: { data: { status: string; count: number }[] }) {
  const total = data.reduce((s, d) => s + d.count, 0);
  const ring = (i: number, weave?: boolean) => {
    const box = { x: i * STEP + T / 2 + PAD, y: T / 2 + PAD, width: W - T, height: H - T, rx: (H - T) / 2 };
    return (
      <g key={`${i}${weave ? "w" : ""}`} fill="none">
        <rect {...box} stroke="#fff" strokeWidth={T + 6} clipPath={weave ? `url(#weave-${i})` : undefined} />
        <rect {...box} stroke={data[i].count ? "#2340ff" : "#c9ccd5"} strokeWidth={T} clipPath={weave ? `url(#weave-${i}-in)` : undefined} />
      </g>
    );
  };
  const joints = data.slice(1).map((_, i) => i);
  return (
    <div>
      <svg viewBox={`0 0 ${STEP * (data.length - 1) + W + PAD * 2} ${H + PAD * 2}`} className="w-full" aria-hidden="true">
        <defs>
          {joints.flatMap((i) => [0, 2].map((grow) => (
            // Өнгөт хэсгийг цагаан хүрээнээс арай томоор тайрснаар залгаас үл харагдана
            <clipPath key={`${i}${grow}`} id={`weave-${i}${grow ? "-in" : ""}`}><rect x={(i + 1) * STEP - 10 - grow} y={H / 2 + PAD - grow} width={W - STEP + 24 + grow * 2} height={H / 2 + PAD + grow} /></clipPath>
          )))}
        </defs>
        {data.map((_, i) => ring(i))}
        {/* Доод огтлолцолд өмнөх холбоосыг дээр нь гаргаж сүлжинэ */}
        {joints.map((i) => ring(i, true))}
        {data.map((d, i) => <text key={d.status} x={i * STEP + W / 2 + PAD} y={H / 2 + PAD + 1} textAnchor="middle" dominantBaseline="central" className="fill-ink text-[40px] font-bold">{d.count}</text>)}
      </svg>
      <ol className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {data.map((d) => (
          <li key={d.status}>
            <Link href={`/admin/orders?status=${d.status}`} className="block h-full rounded-lg px-3 py-2 transition-colors hover:bg-blue-tint sm:text-center">
              <span className="block font-semibold leading-snug">{ORDER_STATUS_LABEL[d.status as OrderStatus]}</span>
              <span className="text-sm text-mute"><span className="sm:sr-only">{d.count} захиалга, </span>{percent(d.count, total)}%</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
