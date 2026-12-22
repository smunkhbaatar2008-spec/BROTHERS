"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { getUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { clientIp, rateLimit, TOO_MANY } from "@/lib/rate-limit";
import { invalid, passwordChangeSchema, profileSchema, registerSchema, reviewSchema, type ActionState } from "@/lib/validation";
import { canReview } from "@/server/reviews";

const LOGIN_FIRST = { ok: false, message: "Эхлээд нэвтэрнэ үү." };

export async function register(_: ActionState, form: FormData): Promise<ActionState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error);
  if (!rateLimit(`register:${await clientIp()}`, 10, 60 * 60_000)) return { ok: false, message: TOO_MANY };
  const { name, email, password } = parsed.data;
  const taken = { ok: false, message: "Бүртгэл үүсгэж чадсангүй.", errors: { email: "Энэ имэйл бүртгэлтэй байна. Нэвтэрч орно уу." } };
  if (await db.user.findUnique({ where: { email } })) return taken;
  try {
    await db.user.create({ data: { name, email, passwordHash: await bcrypt.hash(password, 12) } });
  } catch {
    return taken; // зэрэг хоёр хүсэлт ирсэн үед unique хязгаарлалт барина
  }
  return { ok: true };
}

export async function updateProfile(_: ActionState, form: FormData): Promise<ActionState> {
  const user = await getUser();
  if (!user) return LOGIN_FIRST;
  const parsed = profileSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error);
  await db.user.update({ where: { id: user.id }, data: parsed.data });
  revalidatePath("/account");
  return { ok: true, message: "Мэдээлэл хадгалагдлаа." };
}

export async function changePassword(_: ActionState, form: FormData): Promise<ActionState> {
  const user = await getUser();
  if (!user) return LOGIN_FIRST;
  if (!rateLimit(`password:${user.id}`, 10, 15 * 60_000)) return { ok: false, message: TOO_MANY };
  const parsed = passwordChangeSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error);
  const { passwordHash } = await db.user.findUniqueOrThrow({ where: { id: user.id } });
  if (!(await bcrypt.compare(parsed.data.current, passwordHash))) return { ok: false, message: "Нууц үг солигдсонгүй.", errors: { current: "Одоогийн нууц үг буруу байна" } };
  await db.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(parsed.data.password, 12) } });
  return { ok: true, message: "Нууц үг солигдлоо." };
}

export async function toggleWishlist(productId: string): Promise<{ signedIn: boolean; saved: boolean }> {
  const user = await getUser();
  if (!user) return { signedIn: false, saved: false };
  const { count } = await db.wishlistItem.deleteMany({ where: { userId: user.id, productId: String(productId) } });
  if (count) {
    revalidatePath("/account/wishlist");
    return { signedIn: true, saved: false };
  }
  if (!(await db.product.findFirst({ where: { id: String(productId), isActive: true } }))) return { signedIn: true, saved: false };
  await db.wishlistItem.upsert({ where: { userId_productId: { userId: user.id, productId: String(productId) } }, create: { userId: user.id, productId: String(productId) }, update: {} });
  return { signedIn: true, saved: true };
}

export async function addReview(_: ActionState, form: FormData): Promise<ActionState> {
  const user = await getUser();
  if (!user) return LOGIN_FIRST;
  const parsed = reviewSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error);
  const { productId, rating, comment } = parsed.data;
  if (!(await canReview(user.id, productId))) return { ok: false, message: "Зөвхөн барааг хүлээн авсан хэрэглэгч нэг удаа үнэлнэ." };
  await db.review.create({ data: { productId, rating, comment, userId: user.id, authorName: user.name } });
  revalidatePath("/products/[slug]", "page");
  return { ok: true, message: "Үнэлгээ нийтлэгдлээ. Баярлалаа!" };
}
