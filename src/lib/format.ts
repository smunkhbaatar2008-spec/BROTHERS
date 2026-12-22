import { LEAD_DAYS } from "../config/shop";

export const formatPrice = (n: number) => `${Math.round(n).toLocaleString("en-US")}₮`;

const TZ = "Asia/Ulaanbaatar";
const parts = (d: Date) => Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d).map((p) => [p.type, p.value]));

export const formatDate = (d: Date) => { const p = parts(d); return `${p.year}.${p.month}.${p.day}`; };
export const formatDateTime = (d: Date) => { const p = parts(d); return `${p.year}.${p.month}.${p.day} ${p.hour}:${p.minute}`; };
export const dayKey = (d: Date) => { const p = parts(d); return `${p.year}-${p.month}-${p.day}`; };

const monthDay = (d: Date) => { const p = parts(d); return `${Number(p.month)}-р сарын ${Number(p.day)}`; };
/** Захиалсан өдрөөс тооцсон ирэх хугацаа: «12-р сарын 27 – 1-р сарын 10» */
export const arrivalRange = (from: Date) => [LEAD_DAYS.min, LEAD_DAYS.max].map((n) => monthDay(new Date(from.getTime() + n * 86_400_000))).join(" – ");

export const discountPercent = (price: number, sale: number | null) => (sale && sale < price ? Math.round((1 - sale / price) * 100) : 0);

const MAP: Record<string, string> = { а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "j", з: "z", и: "i", й: "i", к: "k", л: "l", м: "m", н: "n", о: "o", ө: "u", п: "p", р: "r", с: "s", т: "t", у: "u", ү: "u", ф: "f", х: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sh", ъ: "", ы: "i", ь: "i", э: "e", ю: "yu", я: "ya" };
/** Кирилл нэрээс URL-д тохирох slug үүсгэнэ */
export const slugify = (s: string) =>
  s.toLowerCase().split("").map((c) => MAP[c] ?? c).join("").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

/** Хайлтын текст: SQLite кирилл үсгийн том/жижгийг ялгадаг тул JS-ээр жижиг болгож хадгална */
export const normalizeSearch = (s: string) => s.toLocaleLowerCase("mn").replace(/[«»"'.,]/g, " ").replace(/\s+/g, " ").trim();
