import Link from "next/link";
import { AutoRefresh, Bars, CategoryDonut, HeatMap, Rings } from "@/components/admin/dashboard-charts";
import { OrderChain } from "@/components/admin/order-chain";
import { SalesArea } from "@/components/admin/sales-area";
import { Badge, ORDER_TONE } from "@/components/ui/bits";
import { requireAdmin } from "@/lib/auth";
import { ORDER_STATUS_LABEL, type OrderStatus } from "@/lib/constants";
import { formatDateTime, formatPrice } from "@/lib/format";
import { isQPayTest } from "@/server/payments/qpay";
import { getDashboard, getOperations, RANGES } from "@/server/stats";

type Metric = { value: number; previous: number; trend: number[] };

function Delta({ value, previous, comparable }: { value: number; previous: number; comparable: boolean }) {
  if (!comparable) return <span className="text-sm text-white/75">Өмнөх 90 хоногийн түүх хадгалагдахгүй</span>;
  if (!previous) return <span className="text-sm text-white/75">Өмнөх хугацаанд байхгүй</span>;
  const change = Math.round((value / previous - 1) * 100);
  return (
    <span className="text-sm text-white/75">
      <b className={change > 0 ? "text-[#5fe3a1]" : change < 0 ? "text-[#ff9b94]" : "text-white"}>{change > 0 ? "▲ +" : change < 0 ? "▼ −" : ""}{Math.abs(change)}%</b> өмнөхөөс
    </span>
  );
}

function Spark({ trend }: { trend: number[] }) {
  const max = Math.max(...trend, 1);
  const d = trend.map((v, i) => `${i ? "L" : "M"}${((i / (trend.length - 1)) * 100).toFixed(1)} ${(30 - (v / max) * 28).toFixed(1)}`).join("");
  return (
    <svg viewBox="0 0 100 32" preserveAspectRatio="none" className="mt-3 h-8 w-full overflow-visible" aria-hidden="true">
      <path d={d} fill="none" stroke="#7d90ff" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Card({ title, note, className = "", action, empty, children }: { title: string; note?: string; className?: string; action?: React.ReactNode; empty?: boolean; children: React.ReactNode }) {
  return (
    <section aria-label={title} className={`min-w-0 rounded-2xl border border-line bg-white p-5 transition-shadow duration-300 hover:shadow-[0_18px_40px_-24px_rgba(12,13,16,0.35)] sm:p-6 ${className}`}>
      <div className="mb-5 flex items-start justify-between gap-3">
        <div><h2 className="text-lg font-bold">{title}</h2>{note && <p className="text-sm text-mute">{note}</p>}</div>
        {action}
      </div>
      {empty ? <p className="grid min-h-32 place-items-center rounded-xl bg-mist px-4 text-center text-mute">Энэ хугацаанд захиалга алга.</p> : children}
    </section>
  );
}

export default async function AdminHome({ searchParams }: { searchParams: Promise<{ days?: string; sample?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const days = RANGES.find((r) => String(r) === sp.days) ?? 30;
  const isSample = sp.sample === "1";
  const [s, ops] = await Promise.all([getDashboard(days, isSample), getOperations()]);
  const href = (d: number, sample = isSample) => `/admin?days=${d}${sample ? "&sample=1" : ""}`;
  const empty = s.orders.value === 0;
  const todo = [
    { n: ops.pending, label: "шинэ захиалга батлах", to: "/admin/orders?status=PENDING" },
    { n: ops.unpaid, label: "захиалгын төлбөр хүлээгдэж байна", to: "/admin/orders" },
    { n: ops.unread, label: "шинэ зурвас", to: "/admin/messages" },
  ].filter((t) => t.n > 0);
  const kpis: [string, string, Metric][] = [
    ["Төлөгдсөн орлого", formatPrice(s.paid.value), s.paid],
    ["Захиалгын тоо", String(s.orders.value), s.orders],
    ["Дундаж захиалга", formatPrice(s.average.value), s.average],
    ["Шинэ бүртгэл", String(s.signups.value), s.signups],
  ];

  return (
    <>
      <AutoRefresh />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="h-section">Тойм</h1>
        <nav aria-label="Хугацаа" className="flex rounded-full border border-line bg-white p-1">
          {RANGES.map((r) => (
            <Link key={r} href={href(r)} scroll={false} aria-current={r === days ? "true" : undefined} className={`flex min-h-10 items-center whitespace-nowrap rounded-full px-4 text-sm font-semibold transition-colors ${r === days ? "bg-ink text-white" : "hover:bg-mist"}`}>{r} хоног</Link>
          ))}
        </nav>
      </div>

      {isSample ? (
        <p className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#ffd666] px-4 py-3 font-semibold text-[#4a3200]">
          Жишээ өгөгдөл: орлого, графикууд зохиомол, загварыг л харуулна. Сүүлийн захиалга жинхэнэ.
          <Link href={href(days, false)} className="underline underline-offset-4">Жинхэнэ рүү буцах</Link>
        </p>
      ) : ops.totalOrders < 20 && (
        <p className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-blue-tint px-4 py-3">
          Захиалга цөөн үед графикууд сийрэг харагдана.
          <Link href={href(days, true)} className="link font-semibold">Жишээ өгөгдлөөр үзэх</Link>
        </p>
      )}
      {isQPayTest() && !isSample && <p className="mt-3 rounded-xl bg-[#fff1cf] px-4 py-3 text-[#4a3200]">QPay туршилтын горимд байна. Туршилтын төлбөр «Төлөгдсөн орлого»-д тооцогдохгүй.</p>}

      {todo.length > 0 && (
        <ul aria-label="Анхаарах зүйл" className="mt-5 flex flex-wrap gap-2.5">
          {todo.map((t) => (
            <li key={t.label}>
              <Link href={t.to} className="flex min-h-11 items-center gap-2.5 rounded-full border border-line bg-white py-1.5 pl-1.5 pr-4 transition-colors hover:border-blue hover:bg-blue-tint">
                <b className="grid h-8 min-w-8 place-items-center rounded-full bg-blue px-2 text-white tabular-nums">{t.n}</b>{t.label}
              </Link>
            </li>
          ))}
        </ul>
      )}

      <section aria-labelledby="sales" className="spot on-dark relative mt-5 overflow-hidden rounded-2xl bg-ink bg-[radial-gradient(60rem_26rem_at_85%_-10%,rgb(35_64_255/0.5),transparent_70%)] p-5 text-white sm:p-8">
        <div className="relative grid gap-8 xl:grid-cols-[18rem_minmax(0,1fr)]">
          <div>
            <h2 id="sales" className="text-white/85">Захиалгын дүн</h2>
            <p className="mt-1 whitespace-nowrap text-[clamp(2.3rem,4vw,3rem)] font-bold leading-tight tracking-tight">{formatPrice(s.sales.value)}</p>
            <p className="mt-2"><Delta {...s.sales} comparable={s.comparable} /></p>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/75">Сүүлийн {days} хоногт ирсэн захиалга, төлөгдөөгүйг оруулаад.{s.cancelled > 0 && ` Цуцалсан ${s.cancelled} захиалгыг хассан.`}</p>
          </div>
          <div className="min-w-0"><SalesArea key={`${days}${isSample}`} days={s.days} comparable={s.comparable} /></div>
        </div>
        <dl className="relative mt-8 grid gap-x-8 gap-y-6 border-t border-white/15 pt-6 sm:grid-cols-2 xl:grid-cols-4">
          {kpis.map(([label, value, metric]) => (
            <div key={label}>
              <dt className="text-sm text-white/85">{label}</dt>
              <dd className="mt-0.5 text-2xl font-bold">{value}</dd>
              <dd><Delta value={metric.value} previous={metric.previous} comparable={s.comparable || metric === s.signups} /></dd>
              <dd><Spark trend={metric.trend} /></dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="mt-5 grid gap-5 xl:grid-cols-12">
        <Card title="Захиалгын гинж" note={`Сүүлийн ${days} хоногийн захиалга одоо аль шатанд явна`} className="xl:col-span-7" empty={empty}><OrderChain data={s.pipeline} /></Card>
        <Card title="Биелэлт" note="Захиалга, худалдан авагчдын хувь" className="xl:col-span-5" empty={empty}><Rings rates={s.rates} /></Card>

        <Card title="Их захиалагдсан бараа" note="Ширхгээр" className="xl:col-span-4" empty={empty}><Bars data={s.products} unit=" ш" images /></Card>
        <Card title="Ангиллын эзлэх хувь" note="Барааны дүнгээр, купон хасаагүй" className="xl:col-span-4" empty={empty}><CategoryDonut data={s.categories} /></Card>
        <Card title="Хаанаас захиалж байна" note="Захиалгын тоо, дүүрэг ба аймгаар" className="xl:col-span-4" empty={empty}><Bars data={s.places} unit="" /></Card>

        <Card title="Хэзээ захиалдаг вэ" note="Гараг ба цагаар, Улаанбаатарын цаг" className="xl:col-span-7" empty={empty}><HeatMap heat={s.heat} /></Card>
        <Card title="Сүүлийн захиалга" className="xl:col-span-5" action={<Link href="/admin/orders" className="link">Бүгд</Link>}>
          {ops.latest.length === 0 ? <p className="text-mute">Захиалга хараахан ирээгүй байна.</p> : (
            <ul className="divide-y divide-line">
              {ops.latest.map((o) => (
                <li key={o.id}>
                  <Link href={`/admin/orders/${o.number}`} className="-mx-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-lg px-2 py-3 transition-colors hover:bg-mist">
                    <span><span className="font-semibold tabular-nums">{o.number}</span><span className="block text-sm text-mute">{o.customerName}, {formatDateTime(o.createdAt)}</span></span>
                    <span className="flex items-center gap-3"><Badge tone={ORDER_TONE[o.status]}>{ORDER_STATUS_LABEL[o.status as OrderStatus]}</Badge><span className="font-semibold tabular-nums">{formatPrice(o.total)}</span></span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
