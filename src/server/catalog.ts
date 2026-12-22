import "server-only";
import { PAGE_SIZE } from "@/config/shop";
import type { Prisma } from "@/generated/prisma/client";
import { SORTS, type Sort } from "@/lib/constants";
import { db } from "@/lib/db";
import { fuzzySearch } from "@/lib/fuzzy";

const cardInclude = {
  images: { orderBy: { sortOrder: "asc" } },
  variants: { orderBy: { sortOrder: "asc" } },
  category: { select: { name: true, slug: true } },
  reviews: { select: { rating: true, isSample: true } },
} satisfies Prisma.ProductInclude;

type Row = Prisma.ProductGetPayload<{ include: typeof cardInclude }>;

/** Клиент рүү дамжуулах, зөвхөн хэрэгтэй талбартай барааны карт */
function toCard(p: Row) {
  const colors = [...new Map(p.variants.map((v) => [v.colorName, v.colorHex])).entries()].map(([name, hex]) => {
    const own = p.images.filter((i) => i.colorName === name);
    return {
      name,
      hex,
      images: (own.length ? own : p.images).slice(0, 2).map((i) => i.url),
      sizes: p.variants.filter((v) => v.colorName === name).map((v) => ({ variantId: v.id, size: v.size })),
    };
  });
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    category: p.category.name,
    price: p.price,
    salePrice: p.salePrice,
    colors,
    rating: p.reviews.length ? p.reviews.reduce((s, r) => s + r.rating, 0) / p.reviews.length : null,
    reviewCount: p.reviews.length,
    ratingIsSample: p.reviews.some((r) => r.isSample),
  };
}
export type ProductCardData = ReturnType<typeof toCard>;

type SearchParams = Record<string, string | string[] | undefined>;

const list = (v: string | string[] | undefined) => [...new Set((Array.isArray(v) ? v : v ? [v] : []).map((s) => s.trim()).filter(Boolean))].slice(0, 20);
const num = (v: string | undefined) => {
  const n = Number(v);
  return v && Number.isFinite(n) && n >= 0 ? Math.min(Math.floor(n), 1_000_000_000) : undefined;
};

export function parseProductQuery(sp: SearchParams) {
  const one = (k: string) => (Array.isArray(sp[k]) ? sp[k][0] : sp[k]);
  const sort = one("sort");
  return {
    q: one("q")?.slice(0, 80).trim() || undefined,
    category: list(sp.category),
    size: list(sp.size),
    color: list(sp.color),
    min: num(one("min")),
    max: num(one("max")),
    sale: one("sale") === "1",
    sort: (sort && Object.hasOwn(SORTS, sort) ? sort : "new") as Sort,
    page: Math.max(1, num(one("page")) ?? 1),
  };
}
export type ProductQuery = ReturnType<typeof parseProductQuery>;

const ORDER_BY: Record<Sort, Prisma.ProductOrderByWithRelationInput> = {
  new: { createdAt: "desc" },
  "price-asc": { finalPrice: "asc" },
  "price-desc": { finalPrice: "desc" },
  sale: { salePrice: { sort: "asc", nulls: "last" } },
};

/** Галиг, алдаатай бичлэг, өөр нэршлийг таадаг хайлт. Таарсан барааны id-г оноогоор нь эрэмбэлж буцаана */
export async function matchProducts(q: string, includeHidden = false) {
  const rows = await db.product.findMany({
    where: includeHidden ? {} : { isActive: true },
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    select: { id: true, name: true, description: true, material: true, category: { select: { name: true } }, variants: { select: { colorName: true, size: true } } },
  });
  return fuzzySearch(
    rows.map((p) => ({
      id: p.id,
      name: p.name,
      category: p.category.name,
      colors: [...new Set(p.variants.map((v) => v.colorName))],
      sizes: [...new Set(p.variants.map((v) => v.size))],
      text: `${p.description} ${p.material ?? ""}`,
    })),
    q,
  );
}

/** Бичиж байх үеийн санал: зөвхөн жагсаалтад хэрэгтэй талбарууд */
export async function suggestProducts(q: string) {
  const { ids, understood } = await matchProducts(q);
  const rows = await db.product.findMany({
    where: { id: { in: ids.slice(0, 5) } },
    select: { id: true, slug: true, name: true, price: true, salePrice: true, category: { select: { name: true } }, images: { orderBy: { sortOrder: "asc" }, take: 1, select: { url: true } } },
  });
  return {
    total: ids.length,
    understood,
    products: rows
      .sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))
      .map((p) => ({ slug: p.slug, name: p.name, category: p.category.name, price: p.price, salePrice: p.salePrice, image: p.images[0]?.url ?? null })),
  };
}
export type Suggestions = Awaited<ReturnType<typeof suggestProducts>>;

export async function searchProducts(query: ProductQuery) {
  const found = query.q ? await matchProducts(query.q) : null;
  const variant: Prisma.VariantWhereInput = {
    ...(query.size.length ? { size: { in: query.size } } : {}),
    ...(query.color.length ? { colorName: { in: query.color } } : {}),
  };
  const where: Prisma.ProductWhereInput = {
    isActive: true,
    ...(found ? { id: { in: found.ids } } : {}),
    ...(query.category.length ? { category: { slug: { in: query.category } } } : {}),
    ...(query.min !== undefined || query.max !== undefined ? { finalPrice: { gte: query.min, lte: query.max } } : {}),
    ...(query.sale ? { salePrice: { not: null } } : {}),
    ...(Object.keys(variant).length ? { variants: { some: variant } } : {}),
  };
  const orderBy = [ORDER_BY[query.sort], { id: "asc" as const }];
  const understood = found?.understood ?? null;
  // Өөр эрэмбэ сонгоогүй бол хайлтад хамгийн сайн таарснаас нь эхэлнэ
  const ranked = found && query.sort === "new" ? (await db.product.findMany({ where, select: { id: true } })).map((p) => p.id).sort((a, b) => found.ids.indexOf(a) - found.ids.indexOf(b)) : null;
  const total = ranked ? ranked.length : await db.product.count({ where });
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(query.page, pages);
  const skip = (page - 1) * PAGE_SIZE;
  if (ranked) {
    const ids = ranked.slice(skip, skip + PAGE_SIZE);
    const rows = await db.product.findMany({ where: { id: { in: ids } }, include: cardInclude });
    rows.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
    return { products: rows.map(toCard), total, pages, page, understood };
  }
  const rows = await db.product.findMany({ where, orderBy, skip, take: PAGE_SIZE, include: cardInclude });
  return { products: rows.map(toCard), total, pages, page, understood };
}

const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "3XL"];
const sizeRank = (s: string) => (SIZE_ORDER.includes(s) ? SIZE_ORDER.indexOf(s) : /^\d/.test(s) ? 100 + parseInt(s) : 1000);

export async function getFilterOptions() {
  const [categories, variants, range] = await Promise.all([
    db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { name: true, slug: true } }),
    db.variant.findMany({ where: { product: { isActive: true } }, select: { size: true, colorName: true, colorHex: true }, distinct: ["size", "colorName"] }),
    db.product.aggregate({ where: { isActive: true }, _min: { finalPrice: true }, _max: { finalPrice: true } }),
  ]);
  return {
    categories,
    sizes: [...new Set(variants.map((v) => v.size))].sort((a, b) => sizeRank(a) - sizeRank(b) || a.localeCompare(b)),
    colors: [...new Map(variants.map((v) => [v.colorName, v.colorHex])).entries()].map(([name, hex]) => ({ name, hex })),
    minPrice: range._min.finalPrice ?? 0,
    maxPrice: range._max.finalPrice ?? 0,
  };
}
export type FilterOptions = Awaited<ReturnType<typeof getFilterOptions>>;

export const getCategories = () =>
  db.category.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { products: { where: { isActive: true } } } } } });

export async function getCards(args: { where?: Prisma.ProductWhereInput; orderBy?: Prisma.ProductOrderByWithRelationInput; take?: number }) {
  const rows = await db.product.findMany({ ...args, where: { isActive: true, ...args.where }, include: cardInclude });
  return rows.map(toCard);
}

export const getProduct = (slug: string) =>
  db.product.findFirst({
    where: { slug, isActive: true },
    include: { images: { orderBy: { sortOrder: "asc" } }, variants: { orderBy: { sortOrder: "asc" } }, category: true, reviews: { orderBy: { createdAt: "desc" }, take: 50 } },
  });

export async function getWishlistIds(userId: string | undefined) {
  if (!userId) return [];
  return (await db.wishlistItem.findMany({ where: { userId }, select: { productId: true } })).map((w) => w.productId);
}
