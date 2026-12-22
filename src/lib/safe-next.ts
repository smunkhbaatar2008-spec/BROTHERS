/** Нэвтэрсний дараа зөвхөн сайтын дотоод хаяг руу шилжүүлнэ (open redirect-ээс сэргийлнэ) */
export function safeNext(next: string | string[] | undefined, fallback = "/account") {
  if (typeof next !== "string" || !next.startsWith("/") || next.startsWith("//") || /[\\\u0000-\u001f]/.test(next)) return fallback;
  return next;
}
