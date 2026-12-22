import type { Metadata } from "next";
import Link from "next/link";
import { Badge, EmptyState, ORDER_TONE, PAYMENT_TONE } from "@/components/ui/bits";
import { requireUser } from "@/lib/auth";
import { ORDER_STATUS_LABEL, PAYMENT_STATUS_LABEL, type OrderStatus, type PaymentStatus } from "@/lib/constants";
import { db } from "@/lib/db";
import { formatDate, formatPrice } from "@/lib/format";

export const metadata: Metadata = { title: "Миний захиалга", robots: { index: false } };

export default async function MyOrdersPage() {
  const user = await requireUser("/account/orders");
  const orders = await db.order.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 100, include: { items: { select: { id: true, productName: true, quantity: true } } } });
  return (
    <>
      <h1 className="h-page">Миний захиалга</h1>
      <p className="mb-8 mt-3 text-sm text-mute">Дууссан захиалгын түүх 3 сар хадгалагдаад өөрөө устна.</p>
      {orders.length === 0 ? (
        <EmptyState title="Захиалга алга" text="Анхны захиалгаа өгсний дараа явцыг нь эндээс харна." action={{ label: "Бараа үзэх", href: "/products" }} />
      ) : (
        <ul className="space-y-3">
          {orders.map((o) => (
            <li key={o.id}>
              <Link href={`/orders/${o.number}`} className="panel flex flex-wrap items-center gap-x-6 gap-y-2 transition-colors hover:border-ink hover:bg-mist">
                <span className="min-w-40"><span className="block font-bold tabular-nums">{o.number}</span><span className="text-sm text-mute">{formatDate(o.createdAt)}</span></span>
                <span className="min-w-0 flex-1 basis-60 text-mute">{o.items.map((i) => `${i.productName} × ${i.quantity}`).join(", ")}</span>
                <span className="flex flex-wrap gap-2"><Badge tone={ORDER_TONE[o.status]}>{ORDER_STATUS_LABEL[o.status as OrderStatus]}</Badge><Badge tone={PAYMENT_TONE[o.paymentStatus]}>{PAYMENT_STATUS_LABEL[o.paymentStatus as PaymentStatus]}</Badge></span>
                <span className="font-bold tabular-nums">{formatPrice(o.total)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
