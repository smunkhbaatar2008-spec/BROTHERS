"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { clientIp, rateLimit, TOO_MANY } from "@/lib/rate-limit";
import { checkoutSchema, invalid, lookupSchema, type ActionState } from "@/lib/validation";
import { createOrder, findAccessibleOrder, UserError } from "@/server/orders";
import { completeTestPayment, syncPayment } from "@/server/payments/qpay";

export async function placeOrder(input: unknown): Promise<NonNullable<ActionState> & { url?: string }> {
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  if (!rateLimit(`order:${await clientIp()}`, 20, 10 * 60_000)) return { ok: false, message: TOO_MANY };
  try {
    const user = await getUser();
    const order = await createOrder(parsed.data, user?.id ?? null);
    return { ok: true, url: `/orders/${order.number}?key=${order.accessToken}` };
  } catch (e) {
    if (e instanceof UserError) return { ok: false, message: e.message };
    console.error("placeOrder:", e);
    return { ok: false, message: "Захиалга үүсгэж чадсангүй. Түр хүлээгээд дахин оролдоно уу." };
  }
}

/** Дугаар ба утас хоёул таарвал нууц түлхүүртэй хуудас руу нь оруулна */
export async function lookupOrder(form: FormData): Promise<ActionState> {
  const parsed = lookupSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error);
  const { number, phone } = parsed.data;
  // Утас таах оролдлогоос хамгаалж IP болон захиалга тус бүрээр хязгаарлана
  if (!rateLimit(`lookup:${await clientIp()}`, 15, 10 * 60_000) || !rateLimit(`lookup:${number}`, 10, 60 * 60_000)) return { ok: false, message: TOO_MANY };
  const order = await db.order.findUnique({ where: { number }, select: { phone: true, accessToken: true } });
  if (!order || order.phone !== phone) return { ok: false, message: "Ийм дугаар, утастай захиалга олдсонгүй. Хоёуланг нь шалгаад дахин оруулна уу." };
  redirect(`/orders/${number}?key=${order.accessToken}`);
}

async function accessible(number: string, key?: string) {
  return findAccessibleOrder(String(number), key ? String(key) : undefined, await getUser());
}

export async function checkPayment(number: string, key?: string): Promise<{ paid: boolean; message: string }> {
  const order = await accessible(number, key);
  if (!order) return { paid: false, message: "Захиалга олдсонгүй." };
  if (!rateLimit(`pay:${order.id}`, 40, 60_000)) return { paid: false, message: TOO_MANY };
  try {
    const paid = order.paymentStatus === "PAID" || (await syncPayment(order.id));
    if (paid) revalidatePath(`/orders/${order.number}`);
    return { paid, message: paid ? "Төлбөр баталгаажлаа." : "Төлбөр хараахан орж ирээгүй байна." };
  } catch (e) {
    console.error("checkPayment:", e);
    return { paid: false, message: "QPay-тэй холбогдож чадсангүй. Түр хүлээгээд дахин шалгана уу." };
  }
}

export async function finishTestPayment(number: string, key?: string): Promise<{ ok: boolean }> {
  const order = await accessible(number, key);
  if (!order) return { ok: false };
  const ok = await completeTestPayment(order.id);
  revalidatePath(`/orders/${order.number}`);
  return { ok };
}
