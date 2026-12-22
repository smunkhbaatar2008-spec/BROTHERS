"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { normalizeSearch, slugify } from "@/lib/format";
import { categorySchema, couponSchema, invalid, orderStatusSchema, paymentStatusSchema, productSchema, type ActionState } from "@/lib/validation";
import type { PaymentStatus } from "@/lib/constants";
import { changeOrderStatus, UserError } from "@/server/orders";

// Server action бүр нээлттэй endpoint тул эрхийг функц бүрийн эхэнд шалгана.

const fail = (message: string): ActionState => ({ ok: false, message });
const refresh = () => revalidatePath("/", "layout");

async function uniqueSlug(wanted: string, name: string, taken: (slug: string) => Promise<boolean>) {
  const base = wanted || slugify(name) || "bara";
  for (let i = 1; i < 50; i++) {
    const slug = i === 1 ? base : `${base}-${i}`;
    if (!(await taken(slug))) return slug;
  }
  return `${base}-${Date.now()}`;
}

export async function saveProduct(id: string | null, input: unknown): Promise<ActionState> {
  await requireAdmin();
  const parsed = productSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { images, variants, slug: wanted, ...data } = parsed.data;
  const category = await db.category.findUnique({ where: { id: data.categoryId } });
  if (!category) return { ok: false, message: "Ангилал олдсонгүй.", errors: { categoryId: "Ангилал сонгоно уу" } };
  const slug = await uniqueSlug(wanted, data.name, async (s) => Boolean(await db.product.findFirst({ where: { slug: s, ...(id ? { id: { not: id } } : {}) } })));
  const searchText = normalizeSearch([data.name, category.name, data.description, data.material, ...new Set(variants.map((v) => v.colorName))].join(" "));
  const fields = { ...data, slug, searchText, finalPrice: data.salePrice ?? data.price };
  const imageRows = images.map((i, sortOrder) => ({ url: i.url, colorName: i.colorName || null, alt: i.colorName ? `${data.name}, ${i.colorName}` : data.name, sortOrder }));

  try {
    await db.$transaction(async (tx) => {
      const product = id ? await tx.product.update({ where: { id }, data: fields }) : await tx.product.create({ data: fields });
      await tx.productImage.deleteMany({ where: { productId: product.id } });
      await tx.productImage.createMany({ data: imageRows.map((i) => ({ ...i, productId: product.id })) });

      const keep = variants.flatMap((v) => (v.id ? [v.id] : []));
      await tx.variant.deleteMany({ where: { productId: product.id, id: { notIn: keep } } });
      for (const [sortOrder, v] of variants.entries()) {
        const row = { size: v.size, colorName: v.colorName, colorHex: v.colorHex.toLowerCase(), sortOrder };
        if (!v.id) {
          await tx.variant.create({ data: { ...row, productId: product.id } });
          continue;
        }
        const { count } = await tx.variant.updateMany({
          where: { id: v.id, productId: product.id },
          data: row,
        });
        if (count !== 1) throw new UserError(`${v.colorName}, ${v.size}: хувилбар энэ хооронд устсан байна. Хуудсаа сэргээгээд дахин засна уу.`);
      }
    });
  } catch (e) {
    if (e instanceof UserError) return fail(e.message);
    console.error("saveProduct:", e);
    return fail("Хадгалж чадсангүй. Хуудсаа сэргээгээд дахин оролдоно уу.");
  }
  refresh();
  return { ok: true, message: "Бараа хадгалагдлаа." };
}

export async function deleteProduct(id: string): Promise<ActionState> {
  await requireAdmin();
  await db.product.deleteMany({ where: { id: String(id) } });
  refresh();
  return { ok: true, message: "Бараа устлаа." };
}

export async function saveCategory(id: string | null, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = categorySchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error);
  const slug = await uniqueSlug(parsed.data.slug, parsed.data.name, async (s) => Boolean(await db.category.findFirst({ where: { slug: s, ...(id ? { id: { not: id } } : {}) } })));
  const data = { ...parsed.data, slug };
  if (id) await db.category.update({ where: { id }, data });
  else await db.category.create({ data });
  refresh();
  return { ok: true, message: "Ангилал хадгалагдлаа." };
}

export async function deleteCategory(id: string): Promise<ActionState> {
  await requireAdmin();
  const count = await db.product.count({ where: { categoryId: String(id) } });
  if (count) return fail(`Энэ ангилалд ${count} бараа байна. Эхлээд өөр ангилал руу шилжүүлнэ үү.`);
  await db.category.deleteMany({ where: { id: String(id) } });
  refresh();
  return { ok: true, message: "Ангилал устлаа." };
}

export async function saveCoupon(id: string | null, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = couponSchema.safeParse({ ...Object.fromEntries(form), isActive: form.get("isActive") === "on" });
  if (!parsed.success) return invalid(parsed.error);
  if (await db.coupon.findFirst({ where: { code: parsed.data.code, ...(id ? { id: { not: id } } : {}) } })) return { ok: false, message: "Хадгалсангүй.", errors: { code: "Ийм кодтой купон байна" } };
  if (id) await db.coupon.update({ where: { id }, data: parsed.data });
  else await db.coupon.create({ data: parsed.data });
  revalidatePath("/admin/coupons");
  return { ok: true, message: "Купон хадгалагдлаа." };
}

export async function deleteCoupon(id: string): Promise<ActionState> {
  await requireAdmin();
  await db.coupon.deleteMany({ where: { id: String(id) } });
  revalidatePath("/admin/coupons");
  return { ok: true, message: "Купон устлаа." };
}

export async function setOrderStatus(input: { orderId: string; status: string }): Promise<ActionState> {
  await requireAdmin();
  const parsed = orderStatusSchema.safeParse(input);
  if (!parsed.success) return fail("Төлөв буруу байна.");
  try {
    await changeOrderStatus(parsed.data.orderId, parsed.data.status);
  } catch (e) {
    if (e instanceof UserError) return fail(e.message);
    throw e;
  }
  refresh();
  return { ok: true, message: "Захиалгын төлөв өөрчлөгдлөө." };
}

const PAYMENT_NEXT: Record<PaymentStatus, PaymentStatus[]> = { UNPAID: ["PAID"], TEST_PAID: ["PAID", "UNPAID"], PAID: ["REFUNDED", "UNPAID"], REFUNDED: ["PAID"] };

export async function setPaymentStatus(input: { orderId: string; paymentStatus: string }): Promise<ActionState> {
  await requireAdmin();
  const parsed = paymentStatusSchema.safeParse(input);
  if (!parsed.success) return fail("Төлөв буруу байна.");
  const { orderId, paymentStatus } = parsed.data;
  const from = (Object.keys(PAYMENT_NEXT) as PaymentStatus[]).filter((s) => PAYMENT_NEXT[s].includes(paymentStatus));
  const { count } = await db.order.updateMany({ where: { id: orderId, paymentStatus: { in: from } }, data: { paymentStatus } });
  refresh();
  return count ? { ok: true, message: "Төлбөрийн төлөв өөрчлөгдлөө." } : fail("Энэ төлөв рүү шилжүүлэх боломжгүй.");
}

export async function setMessageRead(id: string, isRead: boolean): Promise<ActionState> {
  await requireAdmin();
  await db.contactMessage.updateMany({ where: { id: String(id) }, data: { isRead: Boolean(isRead) } });
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function deleteMessage(id: string): Promise<ActionState> {
  await requireAdmin();
  await db.contactMessage.deleteMany({ where: { id: String(id) } });
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Зурвас устлаа." };
}

export async function deleteReview(id: string): Promise<ActionState> {
  await requireAdmin();
  await db.review.deleteMany({ where: { id: String(id) } });
  refresh();
  return { ok: true, message: "Сэтгэгдэл устлаа." };
}
