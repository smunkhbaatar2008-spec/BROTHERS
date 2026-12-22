import Link from "next/link";
import { DotField } from "@/components/fx/dot-field";
import { CategoryStrip } from "@/components/home/category-strip";
import { Hero } from "@/components/home/hero";
import { ProductCard } from "@/components/product/product-card";
import { Pagination } from "@/components/product/pagination";
import { ProductGrid } from "@/components/product/product-grid";
import { SampleTag, Stars } from "@/components/ui/bits";
import { Reveal } from "@/components/ui/reveal";
import { DELIVERY, LEAD_DAYS, PAGE_SIZE, RETURN_DAYS } from "@/config/shop";
import { getUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { getCards, getCategories, getWishlistIds } from "@/server/catalog";

export default async function HomePage() {
  const user = await getUser();
  const [categories, products, total, sale, reviews, wishlist] = await Promise.all([
    getCategories(),
    getCards({ orderBy: { createdAt: "desc" }, take: PAGE_SIZE }),
    db.product.count({ where: { isActive: true } }),
    getCards({ where: { salePrice: { not: null } }, orderBy: { createdAt: "desc" }, take: 8 }),
    db.review.findMany({ where: { rating: { gte: 4 }, product: { isActive: true } }, orderBy: [{ isSample: "asc" }, { createdAt: "desc" }], take: 3, distinct: ["productId"], include: { product: { select: { name: true, slug: true } } } }),
    getWishlistIds(user?.id),
  ]);

  return (
    <>
      <Hero />

      <section className="wrap pt-16 sm:pt-20" aria-labelledby="cats">
        <h2 id="cats" className="h-section">Юу хайж байна?</h2>
        <CategoryStrip items={categories.map((c) => ({ id: c.id, slug: c.slug, name: c.name, image: c.image, count: c._count.products }))} />
      </section>

      <section className="wrap pt-20 sm:pt-28" aria-labelledby="all">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
          <h2 id="all" className="h-section">Бараа</h2>
          <Link href="/products" className="link font-semibold">Шүүж, эрэмбэлж үзэх</Link>
        </div>
        <ProductGrid products={products} wishlist={wishlist} columns={5} />
        <Pagination page={1} pages={Math.ceil(total / PAGE_SIZE)} href={(n) => (n > 1 ? `/products?page=${n}` : "/products")} />
      </section>

      {sale.length > 0 && (
        <section className="on-dark relative mt-20 bg-blue py-16 text-white sm:mt-24 sm:py-20" aria-labelledby="sale">
          <DotField tone="blue" />
          <div className="wrap relative">
            <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
              <h2 id="sale" className="h-section">Хямдралтай байгаа нь</h2>
              <Link href="/products?sale=1" className="font-semibold underline underline-offset-4 hover:decoration-2">Бүх хямдралыг үзэх</Link>
            </div>
          </div>
          <ul className="relative flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-4 pt-2 sm:scroll-px-6 sm:gap-5 sm:px-6 lg:scroll-px-[max(2.5rem,calc((100vw-1360px)/2+2.5rem))] lg:px-[max(2.5rem,calc((100vw-1360px)/2+2.5rem))]" tabIndex={0} aria-label="Хямдралтай бараа, хажуу тийш гүйлгэнэ">
            {sale.map((p) => (
              <li key={p.id} className="w-[min(62vw,17.5rem)] shrink-0 snap-start"><ProductCard product={p} wished={wishlist.includes(p.id)} dark /></li>
            ))}
          </ul>
        </section>
      )}

      {reviews.length > 0 && (
        <section className="wrap pt-20 sm:pt-24" aria-labelledby="reviews">
          <h2 id="reviews" className="h-section">Өмссөн хүмүүс юу гэдэг вэ</h2>
          {reviews.some((r) => r.isSample) && <p className="mt-3 max-w-xl text-mute">«Жишээ» тэмдэгтэй сэтгэгдэл нь загвар харуулах зорилготой зохиомол текст. Жинхэнэ сэтгэгдэл ирэхээр солигдоно.</p>}
          <ul className="mt-8 grid gap-x-10 gap-y-8 md:grid-cols-3">
            {reviews.map((r, i) => (
              <li key={r.id}>
                <Reveal delay={i * 0.08}>
                  <figure className="border-t-2 border-ink pt-5">
                    <div className="flex items-center justify-between"><Stars value={r.rating} />{r.isSample && <SampleTag />}</div>
                    <blockquote className="mt-4 text-lg leading-relaxed">{r.comment}</blockquote>
                    <figcaption className="mt-4 text-mute">{r.authorName}, <Link className="link" href={`/products/${r.product.slug}`}>{r.product.name}</Link></figcaption>
                  </figure>
                </Reveal>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="wrap pt-20 sm:pt-24" aria-label="Хүргэлт ба буцаалт">
        <dl className="grid border-y border-line sm:grid-cols-3 sm:divide-x sm:divide-line">
          {[
            [`${LEAD_DAYS.min}–${LEAD_DAYS.max} хоногт ирнэ`, `Бараа захиалгаар ирдэг. Улаанбаатарт ${formatPrice(DELIVERY.UB.freeFrom)}-өөс дээш бол хүргэлт үнэгүй.`],
            ["21 аймагт хүргэнэ", `Унаагаар, хүргэлтийн төлбөр ${formatPrice(DELIVERY.RURAL.fee)}.`],
            [`${RETURN_DAYS} хоногт солино`, "Размер таараагүй бол өмсөөгүй барааг солиулж, буцааж болно."],
          ].map(([t, d]) => (
            <div key={t} className="border-b border-line py-6 last:border-0 sm:border-0 sm:px-7 sm:first:pl-0">
              <dt className="display text-2xl">{t}</dt>
              <dd className="mt-2 text-mute">{d} <Link href="/shipping" className="link text-ink">Дэлгэрэнгүй</Link></dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
