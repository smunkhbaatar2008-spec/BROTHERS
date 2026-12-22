import type { Metadata } from "next";
import { Suspense } from "react";
import { Filters } from "@/components/product/filters";
import { GridSkeleton, ProductGrid } from "@/components/product/product-grid";
import { Pagination } from "@/components/product/pagination";
import { EmptyState } from "@/components/ui/bits";
import { getUser } from "@/lib/auth";
import { getCards, getCategories, getFilterOptions, getWishlistIds, parseProductQuery, searchProducts, type ProductQuery } from "@/server/catalog";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

async function headingFor(q: ProductQuery) {
  if (q.q) return `«${q.q}»`;
  if (q.category.length === 1) return (await getCategories()).find((c) => c.slug === q.category[0])?.name ?? "Бүх бараа";
  return q.sale ? "Хямдрал" : "Бүх бараа";
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const q = parseProductQuery(await searchParams);
  const title = await headingFor(q);
  const single = q.category.length === 1 ? `?category=${q.category[0]}` : "";
  return { title: q.q ? `${title} хайлт` : title, description: `${title}: BROTHERS дэлгүүрийн эрэгтэй хувцас, пүүз, аксессуар. Үнэ, размер, өнгөөр шүүж сонгоорой.`, alternates: { canonical: `/products${single}` }, robots: q.q ? { index: false } : undefined };
}

function toParams(q: ProductQuery) {
  const p = new URLSearchParams();
  if (q.q) p.set("q", q.q);
  for (const k of ["category", "size", "color"] as const) q[k].forEach((v) => p.append(k, v));
  if (q.min !== undefined) p.set("min", String(q.min));
  if (q.max !== undefined) p.set("max", String(q.max));
  if (q.sale) p.set("sale", "1");
  if (q.sort !== "new") p.set("sort", q.sort);
  return p;
}

async function Results({ query }: { query: ProductQuery }) {
  const user = await getUser();
  const [{ products, total, page, pages, understood }, wishlist] = await Promise.all([searchProducts(query), getWishlistIds(user?.id)]);
  if (!total) {
    const others = query.q ? await getCards({ orderBy: { createdAt: "desc" }, take: 3 }) : [];
    return (
      <>
        <EmptyState title="Тохирох бараа олдсонгүй" text="Өөр үгээр хайх эсвэл шүүлтүүрээ багасгаад үзээрэй." action={{ label: "Бүх барааг үзэх", href: "/products" }} />
        {others.length > 0 && (
          <div className="mt-12">
            <h2 className="display mb-5 text-3xl">Бусад бараа</h2>
            <ProductGrid products={others} wishlist={wishlist} columns={3} />
          </div>
        )}
      </>
    );
  }
  const href = (n: number) => {
    const p = toParams(query);
    if (n > 1) p.set("page", String(n));
    return `/products${p.size ? `?${p}` : ""}`;
  };
  return (
    <>
      <p role="status" className="sr-only">{total} бараа, {page}/{pages}-р хуудас</p>
      {understood && <p className="mb-5 text-mute">«<b className="text-ink">{understood}</b>» гэж ойлголоо</p>}
      <ProductGrid products={products} wishlist={wishlist} columns={3} priority={3} />
      <Pagination page={page} pages={pages} href={href} />
    </>
  );
}

export default async function ProductsPage({ searchParams }: Props) {
  const query = parseProductQuery(await searchParams);
  const [title, options] = await Promise.all([headingFor(query), getFilterOptions()]);
  const key = toParams(query).toString();
  return (
    <div className="wrap pt-10 sm:pt-14">
      <h1 className="h-page mb-8 break-words">{title}</h1>
      <div className="lg:grid lg:grid-cols-[16.5rem_1fr] lg:gap-10">
        <Filters key={key} query={query} options={options} />
        <section aria-label="Бараанууд">
          <Suspense key={`${key}&${query.page}`} fallback={<GridSkeleton count={9} columns={3} />}>
            <Results query={query} />
          </Suspense>
        </section>
      </div>
    </div>
  );
}
