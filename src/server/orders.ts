import "server-only";
import { randomBytes, randomInt } from "node:crypto";
import { NEXT_STATUSES, type OrderStatus } from "@/lib/constants";
import { db } from "@/lib/db";
import { dayKey } from "@/lib/format";
import type { CheckoutInput } from "@/lib/validation";
import { quoteCart } from "./pricing";

/** Хэрэглэгчид шууд харуулж болох алдаа */
export class UserError extends Error {}

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const orderNumber = () =>
  `BR${dayKey(new Date()).slice(2).replace(/-/g, "")}-${Array.from({ length: 5 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("")}`;

export async function createOrder(input: CheckoutInput, userId: string | null) {
  const existing = await db.order.findUnique({ where: { idempotencyKey: input.idempotencyKey } });
  if (existing) return existing;

  const quote = await quoteCart(input);
  if (quote.missing.length) throw new UserError("Сагсны зарим бараа зарагдахаа больсон байна. Сагсаа шалгана уу.");
  if (input.couponCode && !quote.coupon?.ok) throw new UserError(quote.coupon?.message ?? "Купон хүчингүй байна.");
  if (quote.total !== input.expectedTotal) throw new UserError("Үнэ эсвэл хямдрал өөрчлөгдсөн байна. Шинэчилсэн дүнг шалгаад дахин баталгаажуулна уу.");

  const ub = input.deliveryMethod === "UB";
  return db.$transaction(async (tx) => {
    if (quote.coupon) {
      const c = await tx.coupon.findUnique({ where: { code: quote.coupon.code } });
      const { count } = c
        ? await tx.coupon.updateMany({ where: { id: c.id, isActive: true, ...(c.maxUses !== null ? { usedCount: { lt: c.maxUses } } : {}) }, data: { usedCount: { increment: 1 } } })
        : { count: 0 };
      if (count !== 1) throw new UserError("Купоны ашиглах тоо дууссан байна.");
    }
    return tx.order.create({
      data: {
        number: orderNumber(),
        accessToken: randomBytes(24).toString("base64url"),
        idempotencyKey: input.idempotencyKey,
        userId,
        customerName: input.customerName,
        phone: input.phone,
        email: input.email,
        city: ub ? "Улаанбаатар" : input.region,
        district: ub ? input.region : "",
        address: input.address,
        note: input.note,
        deliveryMethod: input.deliveryMethod,
        deliveryFee: quote.deliveryFee,
        subtotal: quote.subtotal,
        discount: quote.discount,
        total: quote.total,
        couponCode: quote.coupon?.code ?? null,
        paymentMethod: input.paymentMethod,
        // Купоноор бүрэн хямдарч 0₮ болсон захиалгад төлбөр шаардлагагүй
        paymentStatus: quote.total === 0 ? "PAID" : "UNPAID",
        items: {
          create: quote.lines.map((l) => ({ productId: l.productId, variantId: l.variantId, productName: l.name, image: l.image, size: l.size, colorName: l.colorName, unitPrice: l.unitPrice, quantity: l.quantity })),
        },
        events: { create: { status: "PENDING" } },
      },
    });
  });
}

/** Захиалгыг харах эрх: эзэмшигч, админ эсвэл нууц түлхүүртэй холбоос */
export async function findAccessibleOrder(number: string, key: string | undefined, user: { id: string; role: string } | null) {
  const order = await db.order.findUnique({
    where: { number },
    include: { items: { include: { product: { select: { slug: true, isActive: true } } } }, events: { orderBy: { createdAt: "asc" } }, payment: true },
  });
  if (!order) return null;
  const allowed = user?.role === "ADMIN" || (user && order.userId === user.id) || (key && key === order.accessToken);
  return allowed ? order : null;
}
export type FullOrder = NonNullable<Awaited<ReturnType<typeof findAccessibleOrder>>>;

export async function changeOrderStatus(orderId: string, to: OrderStatus) {
  await db.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId } });
    if (!order) throw new UserError("Захиалга олдсонгүй.");
    const from = order.status as OrderStatus;
    if (!NEXT_STATUSES[from].includes(to)) throw new UserError("Энэ төлөв рүү шилжүүлэх боломжгүй.");
    const { count } = await tx.order.updateMany({ where: { id: orderId, status: from }, data: { status: to } });
    if (count !== 1) throw new UserError("Төлөв өөр газраас өөрчлөгдсөн байна. Хуудсаа сэргээнэ үү.");
    await tx.orderEvent.create({ data: { orderId, status: to } });
    if (to === "CANCELLED") {
      if (order.couponCode) await tx.coupon.updateMany({ where: { code: order.couponCode, usedCount: { gt: 0 } }, data: { usedCount: { decrement: 1 } } });
    }
  });
}
