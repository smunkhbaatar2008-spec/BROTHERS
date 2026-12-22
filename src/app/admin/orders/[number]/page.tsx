import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { setOrderStatus, setPaymentStatus } from "@/actions/admin";
import { ActionButton, ConfirmButton } from "@/components/admin/controls";
import { OrderItems, OrderRecipient } from "@/components/order/order-details";
import { Badge, ORDER_TONE, PAYMENT_TONE } from "@/components/ui/bits";
import { requireAdmin } from "@/lib/auth";
import { NEXT_STATUSES, ORDER_STATUS_LABEL, PAYMENT_METHOD_LABEL, PAYMENT_STATUS_LABEL, type OrderStatus, type PaymentMethod, type PaymentStatus } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";
import { findAccessibleOrder } from "@/server/orders";

export const metadata: Metadata = { title: "Захиалга" };

const ACTION: Record<OrderStatus, string> = { PENDING: "Шинэ болгож буцаах", CONFIRMED: "Баталгаажуулах", SHIPPED: "Хүргэлтэд гаргах", DELIVERED: "Хүлээлгэн өгсөн", CANCELLED: "Цуцлах" };
const FLOW: OrderStatus[] = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED"];

export default async function AdminOrder({ params }: { params: Promise<{ number: string }> }) {
  const admin = await requireAdmin();
  const order = await findAccessibleOrder(decodeURIComponent((await params).number), undefined, admin);
  if (!order) notFound();
  const status = order.status as OrderStatus;
  const payment = order.paymentStatus as PaymentStatus;
  const set = (to: OrderStatus) => setOrderStatus.bind(null, { orderId: order.id, status: to });
  const pay = (to: PaymentStatus) => setPaymentStatus.bind(null, { orderId: order.id, paymentStatus: to });
  return (
    <>
      <Link href="/admin/orders" className="link">Бүх захиалга</Link>
      <h1 className="h-section mt-2 tabular-nums">{order.number}</h1>
      <p className="mt-1 text-mute">{formatDateTime(order.createdAt)}</p>
      <div className="mt-6 grid gap-5 xl:grid-cols-[1.5fr_1fr] xl:items-start">
        <div className="space-y-5">
          <section aria-labelledby="st" className="panel">
            <h2 id="st" className="flex flex-wrap items-center gap-3 text-lg font-bold">Захиалгын төлөв <Badge tone={ORDER_TONE[status]}>{ORDER_STATUS_LABEL[status]}</Badge></h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {NEXT_STATUSES[status].map((to) =>
                to === "CANCELLED" ? (
                  <ConfirmButton key={to} action={set(to)} title="Захиалгыг цуцлах уу?" text="Купоны тоо буцаж нэмэгдэнэ. Цуцалсан захиалгыг дахин нээх боломжгүй." confirm="Захиалгыг цуцлах">{ACTION[to]}</ConfirmButton>
                ) : (
                  <ActionButton key={to} action={set(to)} className={FLOW.indexOf(to) > FLOW.indexOf(status) ? "btn-primary btn-sm" : "btn-outline btn-sm"}>{FLOW.indexOf(to) < FLOW.indexOf(status) ? `«${ORDER_STATUS_LABEL[to]}» руу буцаах` : ACTION[to]}</ActionButton>
                ),
              )}
              {NEXT_STATUSES[status].length === 0 && <p className="text-mute">Цуцалсан захиалгын төлөв өөрчлөгдөхгүй.</p>}
            </div>
          </section>
          <section aria-labelledby="pm" className="panel">
            <h2 id="pm" className="flex flex-wrap items-center gap-3 text-lg font-bold">Төлбөр: {PAYMENT_METHOD_LABEL[order.paymentMethod as PaymentMethod]} <Badge tone={PAYMENT_TONE[payment]}>{PAYMENT_STATUS_LABEL[payment]}</Badge></h2>
            {payment === "TEST_PAID" && <p className="mt-3 rounded-lg bg-[#ffd666] px-4 py-3 text-[#4a3200]">Туршилтын төлбөр. Жинхэнэ мөнгө орж ирээгүй тул бараа бүү илгээгээрэй.</p>}
            {order.payment && <p className="mt-3 break-all text-sm text-mute">Нэхэмжлэх: {order.payment.invoiceId}</p>}
            <div className="mt-4 flex flex-wrap gap-2">
              {(payment === "UNPAID" || payment === "TEST_PAID") && <ConfirmButton className="btn-dark btn-sm" action={pay("PAID")} title="Төлбөр орсон уу?" text="Мөнгө дансанд бодитоор орсныг шалгасан үедээ л тэмдэглээрэй. Орлогод тооцогдоно." confirm="Төлөгдсөн гэж тэмдэглэх">Төлөгдсөн гэж тэмдэглэх</ConfirmButton>}
              {payment === "PAID" && <><ActionButton action={pay("REFUNDED")}>Буцаан олгосон</ActionButton><ActionButton action={pay("UNPAID")}>Төлөгдөөгүй болгох</ActionButton></>}
              {payment === "REFUNDED" && <ActionButton action={pay("PAID")}>Төлөгдсөн болгож буцаах</ActionButton>}
            </div>
          </section>
          <section aria-labelledby="it" className="panel"><h2 id="it" className="mb-5 text-lg font-bold">Бараа</h2><OrderItems order={order} /></section>
        </div>
        <div className="space-y-5">
          <section aria-labelledby="to" className="panel"><h2 id="to" className="mb-4 text-lg font-bold">Хүлээн авагч</h2><OrderRecipient order={order} /><a href={`tel:+976${order.phone}`} className="btn-outline btn-sm mt-5">Залгах</a></section>
          <section aria-labelledby="ev" className="panel"><h2 id="ev" className="mb-4 text-lg font-bold">Түүх</h2><ol className="space-y-2.5">{order.events.map((e) => <li key={e.id} className="flex justify-between gap-3"><span>{ORDER_STATUS_LABEL[e.status as OrderStatus]}</span><span className="text-mute tabular-nums">{formatDateTime(e.createdAt)}</span></li>)}</ol></section>
        </div>
      </div>
    </>
  );
}
