"use server";

import { db } from "@/lib/db";
import { clientIp, rateLimit, TOO_MANY } from "@/lib/rate-limit";
import { contactSchema, invalid, type ActionState } from "@/lib/validation";

export async function sendMessage(_: ActionState, form: FormData): Promise<ActionState> {
  const parsed = contactSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return invalid(parsed.error);
  if (!rateLimit(`contact:${await clientIp()}`, 5, 60 * 60_000)) return { ok: false, message: TOO_MANY };
  await db.contactMessage.create({ data: parsed.data });
  return { ok: true, message: "Зурвас илгээгдлээ. Бид тантай удахгүй холбогдоно." };
}
