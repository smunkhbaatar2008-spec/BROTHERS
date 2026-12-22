import "server-only";
import { db } from "@/lib/db";
import { createLiveProvider } from "./live";
import { mockProvider } from "./mock";

export const isQPayTest = () => process.env.QPAY_MODE !== "live";
const provider = () => (isQPayTest() ? mockProvider : createLiveProvider());

/** Нэхэмжлэх байвал түүнийг, эс бөгөөс шинийг үүсгэж буцаана */
export async function ensureInvoice(order: { id: string; number: string; total: number }) {
  const p = provider();
  const existing = await db.payment.findUnique({ where: { orderId: order.id } });
  if (existing && existing.isTest === p.isTest) return existing;
  const callbackUrl = `${process.env.NEXTAUTH_URL ?? "http://localhost:3000"}/api/payments/qpay/callback?order=${encodeURIComponent(order.number)}`;
  const inv = await p.createInvoice({ orderNumber: order.number, amount: order.total, callbackUrl });
  const data = { provider: "QPAY", isTest: p.isTest, invoiceId: inv.invoiceId, qrText: inv.qrText, links: JSON.stringify(inv.links), amount: order.total };
  return db.payment.upsert({ where: { orderId: order.id }, create: { orderId: order.id, ...data }, update: data });
}

/** QPay-ээс төлбөрийг асууж баталгаажуулна. Callback-ийн агуулгад хэзээ ч итгэхгүй. */
export async function syncPayment(orderId: string) {
  const payment = await db.payment.findUnique({ where: { orderId } });
  if (!payment || payment.isTest || isQPayTest()) return false;
  if (payment.paidAt) return true;
  if ((await provider().getPaidAmount(payment.invoiceId)) < payment.amount) return false;
  await db.$transaction([
    db.payment.update({ where: { id: payment.id }, data: { paidAt: new Date() } }),
    db.order.updateMany({ where: { id: orderId, paymentStatus: "UNPAID" }, data: { paymentStatus: "PAID" } }),
  ]);
  return true;
}

/** Зөвхөн туршилтын горимд: TEST_PAID гэж тэмдэглэнэ. PAID болгохгүй тул орлогод тооцогдохгүй. */
export async function completeTestPayment(orderId: string) {
  if (!isQPayTest()) return false;
  const { count } = await db.order.updateMany({
    where: { id: orderId, paymentMethod: "QPAY", paymentStatus: "UNPAID", status: { not: "CANCELLED" }, payment: { isTest: true } },
    data: { paymentStatus: "TEST_PAID" },
  });
  return count === 1;
}
