import "server-only";
import { headers } from "next/headers";

/** Санах ойд суурилсан энгийн хязгаарлагч. Олон сервертэй болбол Redis рүү шилжүүлнэ. */
const hits = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  if (hits.size > 10_000) for (const [k, v] of hits) if (v.resetAt < now) hits.delete(k);
  const entry = hits.get(key);
  if (!entry || entry.resetAt < now) {
    hits.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  entry.count++;
  return entry.count <= limit;
}

export async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0].trim() || h.get("x-real-ip") || "local";
}

export const TOO_MANY = "Хэт олон удаа оролдлоо. Хэдэн минутын дараа дахин оролдоно уу.";
