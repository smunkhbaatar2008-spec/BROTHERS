import "server-only";
import { ORDER_KEEP_DAYS } from "@/config/shop";
import { db } from "@/lib/db";
import { dayKey } from "@/lib/format";

export const RANGES = [7, 30, 90] as const;
export type Range = (typeof RANGES)[number];
const DAY = 86_400_000;
const UB_OFFSET = 8 * 3_600_000;
const OTHER = "Бусад";

type RawItem = { name: string; image: string | null; quantity: number; unitPrice: number; category: string };
type RawOrder = { createdAt: Date; total: number; status: string; paymentStatus: string; place: string; phone: string; items: RawItem[] };
type Raw = { orders: RawOrder[]; signups: Date[]; repeatPhones: Set<string>; categories: string[] };

/** Улаанбаатарын цагаар daysAgo хоногийн өмнөх өдрийн эхлэл */
const startOf = (now: number, daysAgo: number) => new Date(`${dayKey(new Date(now - daysAgo * DAY))}T00:00:00+08:00`);

async function load(since: Date): Promise<Raw> {
  const [orders, users, repeat, categories] = await Promise.all([
    db.order.findMany({
      where: { createdAt: { gte: since } },
      select: {
        createdAt: true, total: true, status: true, paymentStatus: true, phone: true, city: true, district: true,
        items: { select: { productName: true, image: true, quantity: true, unitPrice: true, product: { select: { category: { select: { name: true } } } } } },
      },
    }),
    db.user.findMany({ where: { role: "CUSTOMER", createdAt: { gte: since } }, select: { createdAt: true } }),
    db.order.groupBy({ by: ["phone"], where: { status: { not: "CANCELLED" } }, having: { phone: { _count: { gt: 1 } } } }),
    db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { name: true } }),
  ]);
  return {
    orders: orders.map((o) => ({ ...o, place: o.district || o.city || OTHER, items: o.items.map((i) => ({ name: i.productName, image: i.image, quantity: i.quantity, unitPrice: i.unitPrice, category: i.product?.category.name ?? OTHER })) })),
    signups: users.map((u) => u.createdAt),
    repeatPhones: new Set(repeat.map((r) => r.phone)),
    categories: categories.map((c) => c.name),
  };
}

/** Графикийг урьдчилж харах зохиомол өгөгдөл. Санах ойд л үүснэ, өгөгдлийн санд бичихгүй. */
async function sample(days: number, now: number): Promise<Raw> {
  let seed = 20261;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  const pick = <T,>(list: T[], power = 1) => list[Math.floor(rnd() ** power * list.length)];
  const [products, categories] = await Promise.all([
    db.product.findMany({ where: { isActive: true }, orderBy: { id: "asc" }, select: { name: true, finalPrice: true, category: { select: { name: true } }, images: { take: 1, orderBy: { sortOrder: "asc" }, select: { url: true } } } }),
    db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { name: true } }),
  ]);
  const raw: Raw = { orders: [], signups: [], repeatPhones: new Set(), categories: categories.map((c) => c.name) };
  if (!products.length) return raw;
  const places = ["Баянзүрх", "Хан-Уул", "Баянгол", "Сонгинохайрхан", "Сүхбаатар", "Налайх", "Чингэлтэй", "Дархан-Уул", "Орхон", "Өмнөговь"];
  const hours = [12, 20, 21, 19, 13, 22, 18, 11, 17, 15, 10, 23, 9];
  const begin = startOf(now, days * 2 - 1).getTime();
  for (let d = 0; d < days * 2; d++) {
    const weekday = new Date(begin + d * DAY + UB_OFFSET).getUTCDay();
    const count = Math.round((2.2 + (d / (days * 2)) * 3.5) * (weekday === 0 || weekday === 6 ? 1.6 : 1) * (0.55 + rnd() * 0.9));
    for (let i = 0; i < count; i++) {
      const createdAt = new Date(begin + d * DAY + pick(hours, 1.5) * 3_600_000 + Math.floor(rnd() * 3_600_000));
      if (createdAt.getTime() > now) continue;
      const items = Array.from({ length: 1 + Math.floor(rnd() ** 2 * 3) }, () => {
        const p = pick(products, 1.5);
        return { name: p.name, image: p.images[0]?.url ?? null, quantity: rnd() > 0.88 ? 2 : 1, unitPrice: p.finalPrice, category: p.category.name };
      });
      const age = (now - createdAt.getTime()) / DAY;
      const status = rnd() < 0.06 ? "CANCELLED" : age < 0.7 ? "PENDING" : age < 8 ? "CONFIRMED" : age < 13 ? "SHIPPED" : "DELIVERED";
      const phone = String(90000000 + Math.floor(rnd() ** 1.6 * 260));
      if (Number(phone) < 90000060) raw.repeatPhones.add(phone);
      const isPaid = status !== "CANCELLED" && (age > 1 || rnd() > 0.4) && rnd() > 0.05;
      raw.orders.push({ createdAt, total: items.reduce((s, x) => s + x.unitPrice * x.quantity, 0), status, paymentStatus: isPaid ? "PAID" : "UNPAID", place: pick(places, 1.7), phone, items });
    }
    for (let i = rnd() * 2.6; i > 1; i--) raw.signups.push(new Date(begin + d * DAY + 12 * 3_600_000));
  }
  return raw;
}

const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);

function group<T>(list: T[], key: (x: T) => string, value: (x: T) => number) {
  const map = new Map<string, number>();
  for (const x of list) map.set(key(x), (map.get(key(x)) ?? 0) + value(x));
  return [...map].map(([name, total]) => ({ name, value: total })).sort((a, b) => b.value - a.value);
}

function aggregate(raw: Raw, days: number, now: number) {
  const keys = Array.from({ length: days * 2 }, (_, i) => dayKey(new Date(now - (days * 2 - 1 - i) * DAY)));
  const index = new Map(keys.map((k, i) => [k, i]));
  const daily = keys.map(() => ({ total: 0, count: 0, paid: 0, signups: 0 }));
  const current: RawOrder[] = [];
  for (const o of raw.orders) {
    const i = index.get(dayKey(o.createdAt));
    if (i === undefined) continue;
    if (i >= days) current.push(o);
    if (o.status === "CANCELLED") continue;
    daily[i].total += o.total;
    daily[i].count++;
    if (o.paymentStatus === "PAID") daily[i].paid += o.total;
  }
  for (const s of raw.signups) {
    const i = index.get(dayKey(s));
    if (i !== undefined) daily[i].signups++;
  }
  const before = daily.slice(0, days);
  const after = daily.slice(days);
  const live = current.filter((o) => o.status !== "CANCELLED");

  const metric = (get: (d: (typeof daily)[number]) => number) => ({ value: sum(after.map(get)), previous: sum(before.map(get)), trend: after.map(get) });
  const sales = metric((d) => d.total);
  const orders = metric((d) => d.count);

  const items = live.flatMap((o) => o.items);
  // Өнгө нь ангиллаа дагана (эрэмбээ биш): эхний 5 ангилал өөрийн өнгөтэй, бусад нь саарал
  const named = raw.categories.filter((c) => c !== OTHER).slice(0, 5);
  const byCategory = group(items, (i) => (named.includes(i.category) ? i.category : OTHER), (i) => i.unitPrice * i.quantity);
  const images = new Map(items.map((i) => [i.name, i.image]));
  const places = group(live, (o) => o.place, () => 1);
  const restPlaces = sum(places.slice(6).map((p) => p.value));

  // Гараг × 3 цагийн хэсэг
  const heat = Array.from({ length: 7 }, () => Array<number>(8).fill(0));
  for (const o of live) {
    const t = new Date(o.createdAt.getTime() + UB_OFFSET);
    heat[(t.getUTCDay() + 6) % 7][Math.floor(t.getUTCHours() / 3)]++;
  }
  const phones = [...new Set(live.map((o) => o.phone))];
  const count = (test: (o: RawOrder) => boolean) => live.filter(test).length;
  return {
    days: after.map((d, i) => ({ label: keys[days + i].slice(5).replace("-", "."), total: d.total, count: d.count, previous: before[i].total, previousLabel: keys[i].slice(5).replace("-", ".") })),
    sales,
    orders,
    paid: metric((d) => d.paid),
    signups: metric((d) => d.signups),
    average: {
      value: orders.value ? Math.round(sales.value / orders.value) : 0,
      previous: orders.previous ? Math.round(sales.previous / orders.previous) : 0,
      trend: after.map((d) => (d.count ? Math.round(d.total / d.count) : 0)),
    },
    pipeline: ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED"].map((status) => ({ status, count: count((o) => o.status === status) })),
    cancelled: current.length - live.length,
    categories: [...named, OTHER].map((name, i) => ({ name, slot: name === OTHER ? 5 : i, value: byCategory.find((c) => c.name === name)?.value ?? 0 })).filter((c) => c.value > 0),
    products: group(items, (i) => i.name, (i) => i.quantity).slice(0, 6).map((p) => ({ ...p, image: images.get(p.name) ?? null })),
    places: [...places.slice(0, 6), ...(restPlaces ? [{ name: "Бусад газар", value: restPlaces }] : [])],
    heat,
    rates: {
      paid: { part: count((o) => o.paymentStatus === "PAID"), whole: live.length },
      delivered: { part: count((o) => o.status === "DELIVERED"), whole: live.length },
      repeat: { part: phones.filter((p) => raw.repeatPhones.has(p)).length, whole: phones.length },
    },
  };
}

export async function getDashboard(days: Range, isSample: boolean) {
  const now = new Date().getTime();
  // Дууссан захиалга устдаг тул өмнөх хугацаа нь бүтэн хадгалагдсан үед л харьцуулна
  const comparable = isSample || days * 2 <= ORDER_KEEP_DAYS;
  return { comparable, ...aggregate(isSample ? await sample(days, now) : await load(startOf(now, days * 2 - 1)), days, now) };
}
export type Dashboard = Awaited<ReturnType<typeof getDashboard>>;

/** Одоогийн байдал: сонгосон хугацаанаас үл хамаарна */
export async function getOperations() {
  const [pending, unpaid, unread, totalOrders, latest] = await Promise.all([
    db.order.count({ where: { status: "PENDING" } }),
    db.order.count({ where: { paymentStatus: "UNPAID", status: { not: "CANCELLED" } } }),
    db.contactMessage.count({ where: { isRead: false } }),
    db.order.count(),
    db.order.findMany({ orderBy: { createdAt: "desc" }, take: 7, select: { id: true, number: true, customerName: true, createdAt: true, status: true, total: true } }),
  ]);
  return { pending, unpaid, unread, totalOrders, latest };
}
