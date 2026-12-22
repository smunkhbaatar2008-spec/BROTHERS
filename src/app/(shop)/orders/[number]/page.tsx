import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { z } from "zod";
import { OrderItems, OrderRecipient } from "@/components/order/order-details";
import { QPayPanel } from "@/components/order/qpay-panel";
import { Badge, ORDER_TONE, PAYMENT_TONE } from "@/components/ui/bits";
import { LeadNotice } from "@/components/ui/lead-notice";
import { CheckIcon } from "@/components/ui/icons";
import { SHOP } from "@/config/shop";
import { getUser } from "@/lib/auth";
import { ORDER_STATUS_LABEL, PAYMENT_METHOD_LABEL, PAYMENT_STATUS_LABEL, type OrderStatus, type PaymentMethod, type PaymentStatus } from "@/lib/constants";
import { formatDateTime, formatPrice } from "@/lib/format";
import { findAccessibleOrder, type FullOrder } from "@/server/orders";
import { ensureInvoice } from "@/server/payments/qpay";

export const metadata: Metadata = { title: "Захиалга", robots: { index: false }, referrer: "no-referrer" };

const linksSchema = z.array(z.object({ name: z.string(), link: z.string() }));

async function qpayProps(order: FullOrder) {
  try {
    const payment = await ensureInvoice(order);
    const svg = await QRCode.toString(payment.qrText, { type: "svg", margin: 1, errorCorrectionLevel: "M" });
    return { isTest: payment.isTest, qr: `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`, links: linksSchema.catch([]).parse(JSON.parse(payment.links)) };
  } catch (e) {
    console.error("QPay invoice:", e);
    return null;
  }
}

function BankPanel({ order }: { order: FullOrder }) {
  const { bank } = SHOP;
  return (
    <div>
      {bank.isPlaceholder && <p className="mb-5 rounded-lg bg-[#ffd666] px-4 py-3 font-semibold text-[#4a3200]">Түр данс: энэ бол загвар мэдээлэл. Мөнгө бүү шилжүүлээрэй.</p>}
      <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
        {[["Банк", bank.bankName], ["Дансны дугаар", bank.accountNumber], ["Хүлээн авагч", bank.accountName], ["Дүн", formatPrice(order.total)], ["Гүйлгээний утга", order.number]].map(([k, v]) => (
          <div key={k}><dt className="text-sm text-mute">{k}</dt><dd className="text-lg font-semibold tabular-nums">{v}</dd></div>
        ))}
      </dl>
      <p className="mt-4 text-mute">Гүйлгээний утга дээр захиалгын дугаараа яг бичээрэй. Ажилтан гүйлгээг шалгасны дараа төлөв «Төлөгдсөн» болно.</p>
    </div>
  );
}

const STEPS: OrderStatus[] = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED"];

export default async function OrderPage({ params, searchParams }: { params: Promise<{ number: string }>; searchParams: Promise<{ key?: string | string[] }> }) {
  const [{ number }, sp] = await Promise.all([params, searchParams]);
  const key = typeof sp.key === "string" ? sp.key : undefined;
  const user = await getUser();
  const order = await findAccessibleOrder(decodeURIComponent(number), key, user);
  if (!order) notFound();

  const status = order.status as OrderStatus;
  const cancelled = status === "CANCELLED";
  const awaiting = order.paymentStatus === "UNPAID" && !cancelled;
  const qpay = awaiting && order.paymentMethod === "QPAY" ? await qpayProps(order) : null;
  const step = STEPS.indexOf(status);

  return (
    <div className="wrap max-w-5xl pt-10 sm:pt-14">
      <div className="flex items-start gap-4">
        {!cancelled && <span className="mt-1 grid size-12 shrink-0 place-items-center rounded-full bg-blue text-white"><CheckIcon className="size-7" /></span>}
        <div>
          <h1 className="h-section">{cancelled ? "Захиалга цуцлагдсан" : status === "PENDING" ? "Захиалга хүлээн авлаа" : "Захиалга"}</h1>
          <p className="mt-2 text-lg">Дугаар: <strong data-testid="order-number" className="tabular-nums">{order.number}</strong></p>
          <p className="text-mute">{formatDateTime(order.createdAt)}</p>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <Badge tone={ORDER_TONE[status]}>{ORDER_STATUS_LABEL[status]}</Badge>
        <Badge tone={PAYMENT_TONE[order.paymentStatus]}>{PAYMENT_METHOD_LABEL[order.paymentMethod as PaymentMethod]}: {PAYMENT_STATUS_LABEL[order.paymentStatus as PaymentStatus]}</Badge>
      </div>

      {!cancelled && (
        <ol aria-label="Захиалгын явц" className="mt-8 grid grid-cols-4 gap-1.5 sm:gap-3">
          {STEPS.map((s, i) => {
            const at = order.events.findLast((e) => e.status === s)?.createdAt;
            return (
              <li key={s} aria-current={i === step ? "step" : undefined} className={i <= step ? "" : "text-mute"}>
                <span className={`block h-1.5 rounded-full ${i <= step ? "bg-blue" : "bg-line"}`} />
                <span className={`mt-2 block leading-tight max-sm:whitespace-nowrap ${i === step ? "font-bold" : "max-sm:sr-only"} ${i === 3 ? "max-sm:text-right max-sm:[direction:rtl]" : ""}`}>{ORDER_STATUS_LABEL[s]}</span>
                {at && i <= step && <span className="hidden text-sm text-mute sm:block">{formatDateTime(at)}</span>}
              </li>
            );
          })}
        </ol>
      )}

      {!cancelled && status !== "DELIVERED" && <LeadNotice from={order.createdAt} className="mt-8" />}

      {awaiting && (
        <section aria-labelledby="pay" className="panel mt-8">
          <h2 id="pay" className="mb-4 text-2xl font-bold">Төлбөр: {formatPrice(order.total)}</h2>
          {order.paymentMethod === "BANK_TRANSFER" ? <BankPanel order={order} /> : qpay ? <QPayPanel number={order.number} orderKey={key} {...qpay} /> : <p role="alert" className="font-medium text-danger">QPay нэхэмжлэх үүсгэж чадсангүй. Захиалга тань хадгалагдсан. Хуудсаа хэсэг хугацааны дараа сэргээх эсвэл {SHOP.phone} руу залгана уу.</p>}
        </section>
      )}
      {order.paymentStatus === "TEST_PAID" && <p role="status" className="mt-8 rounded-lg bg-[#ffd666] px-5 py-4 font-semibold text-[#4a3200]">Туршилтын төлбөр дууслаа. Жинхэнэ мөнгө шилжээгүй, энэ захиалга төлөгдсөнд тооцогдохгүй.</p>}

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-start">
        <section aria-labelledby="items" className="panel"><h2 id="items" className="mb-5 text-xl font-bold">Бараа</h2><OrderItems order={order} /></section>
        <section aria-labelledby="to" className="panel"><h2 id="to" className="mb-5 text-xl font-bold">Хүлээн авагч</h2><OrderRecipient order={order} /></section>
      </div>
      {!user && <p className="mt-6 text-mute">Захиалгын дугаараа тэмдэглэж аваарай. Явцыг <Link href="/orders" className="link text-ink">«Захиалга шалгах»</Link> хуудсаар дугаар, утсаараа хэзээ ч харна.</p>}
      <div className="mt-8 flex flex-wrap gap-3">
        {user && <Link href="/account/orders" className="btn-dark">Миний захиалгууд</Link>}
        <Link href="/products" className="btn-outline">Дэлгүүр лүү буцах</Link>
      </div>
    </div>
  );
}
