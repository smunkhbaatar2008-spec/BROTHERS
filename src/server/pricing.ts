import "server-only";
import { DELIVERY } from "@/config/shop";
import type { DeliveryMethod } from "@/lib/constants";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";

export type QuoteLine = {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  image: string | null;
  size: string;
  colorName: string;
  price: number;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
};
export type Quote = {
  lines: QuoteLine[];
  /** Устсан эсвэл зарахаа больсон хувилбарууд */
  missing: string[];
  subtotal: number;
  discount: number;
  coupon: { code: string; ok: boolean; message: string } | null;
  deliveryFee: number;
  total: number;
  canCheckout: boolean;
};

function deliveryFee(method: DeliveryMethod, amount: number) {
  const d = DELIVERY[method];
  return d.freeFrom !== null && amount >= d.freeFrom ? 0 : d.fee;
}

async function evaluateCoupon(code: string, subtotal: number) {
  const c = await db.coupon.findUnique({ where: { code } });
  const fail = (message: string) => ({ discount: 0, coupon: { code, ok: false, message } });
  if (!c || !c.isActive) return fail("Ийм купон олдсонгүй.");
  if (c.expiresAt && c.expiresAt < new Date()) return fail("Купоны хугацаа дууссан байна.");
  if (c.maxUses !== null && c.usedCount >= c.maxUses) return fail("Купоны ашиглах тоо дууссан байна.");
  if (subtotal < c.minSubtotal) return fail(`Энэ купон ${formatPrice(c.minSubtotal)}-өөс дээш худалдан авалтад хүчинтэй.`);
  const discount = Math.min(subtotal, c.type === "PERCENT" ? Math.floor((subtotal * c.value) / 100) : c.value);
  return { discount, coupon: { code, ok: true, message: c.type === "PERCENT" ? `${c.value}% хямдарлаа.` : `${formatPrice(c.value)} хямдарлаа.` } };
}

/**
 * Үнэ, хямдрал, хүргэлтийг бүгдийг өгөгдлийн сангаас тооцно.
 * Клиентээс зөвхөн variantId болон тоо ширхэг ирнэ.
 */
export async function quoteCart(input: { lines: { variantId: string; quantity: number }[]; couponCode?: string; deliveryMethod: DeliveryMethod }): Promise<Quote> {
  const variants = await db.variant.findMany({
    where: { id: { in: input.lines.map((l) => l.variantId) }, product: { isActive: true } },
    include: { product: { include: { images: { orderBy: { sortOrder: "asc" } } } } },
  });
  const byId = new Map(variants.map((v) => [v.id, v]));
  const missing: string[] = [];
  const lines: QuoteLine[] = [];
  for (const l of input.lines) {
    const v = byId.get(l.variantId);
    if (!v) {
      missing.push(l.variantId);
      continue;
    }
    const p = v.product;
    lines.push({
      variantId: v.id,
      productId: p.id,
      slug: p.slug,
      name: p.name,
      image: (p.images.find((i) => i.colorName === v.colorName) ?? p.images[0])?.url ?? null,
      size: v.size,
      colorName: v.colorName,
      price: p.price,
      unitPrice: p.finalPrice,
      quantity: l.quantity,
      lineTotal: p.finalPrice * l.quantity,
    });
  }
  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  const { discount, coupon } = input.couponCode && lines.length ? await evaluateCoupon(input.couponCode, subtotal) : { discount: 0, coupon: null };
  const fee = lines.length ? deliveryFee(input.deliveryMethod, subtotal - discount) : 0;
  return {
    lines,
    missing,
    subtotal,
    discount,
    coupon,
    deliveryFee: fee,
    total: subtotal - discount + fee,
    canCheckout: lines.length > 0 && missing.length === 0,
  };
}
