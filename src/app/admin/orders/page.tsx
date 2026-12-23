import type { Metadata } from "next";
import Link from "next/link";
import { AdminSearch, Pager } from "@/components/admin/list-tools";
import { Badge, ORDER_TONE, PAYMENT_TONE } from "@/components/ui/bits";
import type { Prisma } from "@/generated/prisma/client";
import { requireAdmin } from "@/lib/auth";
import { ORDER_STATUSES, ORDER_STATUS_LABEL, PAYMENT_STATUS_LABEL, type OrderStatus, type PaymentStatus } from "@/lib/constants";
import { db } from "@/lib/db";
import { formatDateTime, formatPrice } from "@/lib/format";

export const metadata: Metadata = { title: "Захиалга" };
const SIZE = 25;

export default async function AdminOrders({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; page?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const q = String(sp.q ?? "").trim().slice(0, 60);
  const status = ORDER_STATUSES.find((s) => s === sp.status);
  const where: Prisma.OrderWhereInput = { ...(status ? { status } : {}), ...(q ? { OR: [{ number: { contains: q.toUpperCase() } }, { phone: { contains: q } }, { customerName: { contains: q, mode: "insensitive" } }] } : {}) };
  const [total, counts] = await Promise.all([db.order.count({ where }), db.order.groupBy({ by: ["status"], _count: true })]);
  const pages = Math.max(1, Math.ceil(total / SIZE));
  const page = Math.min(pages, Math.max(1, Number(sp.page) || 1));
  const orders = await db.order.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * SIZE, take: SIZE, include: { _count: { select: { items: true } } } });
  const countOf = (s: string) => counts.find((c) => c.status === s)?._count ?? 0;
  return (
    <>
      <h1 className="h-section">Захиалга</h1>
      <p className="mt-2 text-sm text-mute">Хүлээлгэн өгсөн, цуцалсан захиалга 3 сарын дараа өөрөө устна. Дуусаагүй захиалга устахгүй.</p>
      <AdminSearch action="/admin/orders" q={q} placeholder="Дугаар, утас, нэр" hidden={{ status: status ?? "" }} />
      <nav aria-label="Төлвөөр шүүх" className="mt-4 flex flex-wrap gap-2">
        <Link href="/admin/orders" className={`chip ${!status ? "chip-on" : "bg-white"}`}>Бүгд</Link>
        {ORDER_STATUSES.map((s) => <Link key={s} href={`/admin/orders?status=${s}`} className={`chip ${status === s ? "chip-on" : "bg-white"}`}>{ORDER_STATUS_LABEL[s]} ({countOf(s)})</Link>)}
      </nav>
      <div className="mt-5 overflow-x-auto rounded-xl border border-line bg-white">
        <table className="table">
          <thead><tr><th scope="col">Дугаар</th><th scope="col">Хэрэглэгч</th><th scope="col">Огноо</th><th scope="col">Дүн</th><th scope="col">Төлбөр</th><th scope="col">Төлөв</th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td className="whitespace-nowrap"><Link href={`/admin/orders/${o.number}`} className="link inline-block py-2 font-bold tabular-nums">{o.number}</Link></td>
                <td className="min-w-36">{o.customerName}<span className="block text-mute tabular-nums">{o.phone}</span></td>
                <td className="whitespace-nowrap tabular-nums">{formatDateTime(o.createdAt)}</td>
                <td className="whitespace-nowrap font-semibold tabular-nums">{formatPrice(o.total)}<span className="block font-normal text-mute">{o._count.items} нэр төрөл</span></td>
                <td><Badge tone={PAYMENT_TONE[o.paymentStatus]}>{PAYMENT_STATUS_LABEL[o.paymentStatus as PaymentStatus]}</Badge></td>
                <td><Badge tone={ORDER_TONE[o.status]}>{ORDER_STATUS_LABEL[o.status as OrderStatus]}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && <p className="p-8 text-center text-mute">{q || status ? "Тохирох захиалга алга." : "Захиалга хараахан ирээгүй байна."}</p>}
      </div>
      <Pager page={page} pages={pages} href={(n) => `/admin/orders?${new URLSearchParams({ ...(q ? { q } : {}), ...(status ? { status } : {}), page: String(n) })}`} />
    </>
  );
}
