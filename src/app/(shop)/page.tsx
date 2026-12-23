import Link from "next/link";
import { DotField } from "@/components/fx/dot-field";
import { CategoryStrip } from "@/components/home/category-strip";
import { Hero } from "@/components/home/hero";
import { Intro } from "@/components/home/intro";
import { Marquee } from "@/components/home/marquee";
import { ProductCard } from "@/components/product/product-card";
import { Pagination } from "@/components/product/pagination";
import { ProductGrid } from "@/components/product/product-grid";
import { SampleTag, Stars } from "@/components/ui/bits";
import { ArrowIcon } from "@/components/ui/icons";
import { LinksMark } from "@/components/ui/logo";
import { Reveal } from "@/components/ui/reveal";
import { DELIVERY, LEAD_DAYS, PAGE_SIZE, RETURN_DAYS } from "@/config/shop";
import { getUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { getCards, getCategories, getWishlistIds } from "@/server/catalog";

/** Хэсгийн гарчиг: дугаар, жижиг шошго, том гарчиг, баруун талд холбоос */
function SectionHead({ id, n, label, title, action }: { id: string; n: string; label: string; title: string; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="mb-3 flex items-center gap-3 text-sm font-bold uppercase tracking-[0.2em] text-blue">
          <span className="tabular-nums">{n}</span><span className="h-px w-10 bg-current" />{label}
        </p>
        <h2 id={id} className="h-section">{title}</h2>
      </div>
      {action}
    </div>
  );
}

const MoreLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Link href={href} className="group inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-5 font-semibold transition-colors hover:border-ink hover:bg-ink hover:text-paper">
    {children} <ArrowIcon className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
  </Link>
);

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
      <Intro />
      <Hero total={total} />
      <Marquee />

      <section className="wrap pt-16 sm:pt-24" aria-labelledby="cats">
        <SectionHead id="cats" n="01" label="Ангилал" title="Юу хайж байна?" />
        <CategoryStrip items={categories.map((c) => ({ id: c.id, slug: c.slug, name: c.name, image: c.image, count: c._count.products }))} />
      </section>

      <section className="wrap pt-20 sm:pt-28" aria-labelledby="all">
        <SectionHead id="all" n="02" label="Шинэ ирэлт" title="Бараа" action={<MoreLink href="/products">Шүүж, эрэмбэлж үзэх</MoreLink>} />
        <ProductGrid products={products} wishlist={wishlist} columns={5} />
        <Pagination page={1} pages={Math.ceil(total / PAGE_SIZE)} href={(n) => (n > 1 ? `/products?page=${n}` : "/products")} />
      </section>

      {sale.length > 0 && (
        <section className="on-dark relative mt-20 overflow-hidden bg-blue py-16 text-white sm:mt-28 sm:py-20" aria-labelledby="sale">
          <DotField tone="blue" />
          <div aria-hidden="true" className="aurora pointer-events-none absolute inset-0 opacity-60" />
          <div className="wrap relative">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="mb-3 flex items-center gap-3 text-sm font-bold uppercase tracking-[0.2em] text-white/85"><span>03</span><span className="h-px w-10 bg-current" />Хямдрал</p>
                <h2 id="sale" className="h-section">Хямдралтай байгаа нь</h2>
              </div>
              <Link href="/products?sale=1" className="btn-light group">Бүх хямдралыг үзэх <ArrowIcon className="size-4 transition-transform duration-300 group-hover:translate-x-1" /></Link>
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
        <section className="wrap pt-20 sm:pt-28" aria-labelledby="reviews">
          <SectionHead id="reviews" n="04" label="Сэтгэгдэл" title="Өмссөн хүмүүс юу гэдэг вэ" />
          {reviews.some((r) => r.isSample) && <p className="-mt-3 mb-8 max-w-xl text-mute">«Жишээ» тэмдэгтэй сэтгэгдэл нь загвар харуулах зорилготой зохиомол текст. Жинхэнэ сэтгэгдэл ирэхээр солигдоно.</p>}
          <ul className="grid gap-5 md:grid-cols-3">
            {reviews.map((r, i) => (
              <li key={r.id}>
                <Reveal delay={i * 0.08} className="h-full">
                  <figure className="spot relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-paper p-6 transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-blue/50 hover:shadow-[0_24px_60px_-30px_rgb(35_64_255/0.55)] sm:p-7">
                    <span aria-hidden="true" className="display absolute -right-1 -top-6 text-[9rem] leading-none text-blue/10">”</span>
                    <div className="flex items-center justify-between"><Stars value={r.rating} />{r.isSample && <SampleTag />}</div>
                    <blockquote className="relative mt-4 flex-1 text-lg leading-relaxed">{r.comment}</blockquote>
                    <figcaption className="mt-5 flex items-center gap-3 border-t border-line pt-4 text-mute">
                      <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-blue font-bold text-white">{r.authorName.slice(0, 1)}</span>
                      <span><span className="block font-semibold text-ink">{r.authorName}</span><Link className="link text-sm" href={`/products/${r.product.slug}`}>{r.product.name}</Link></span>
                    </figcaption>
                  </figure>
                </Reveal>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="wrap pt-20 sm:pt-28" aria-label="Хүргэлт ба буцаалт">
        <dl className="grid gap-4 sm:grid-cols-3">
          {[
            ["01", `${LEAD_DAYS.min}–${LEAD_DAYS.max} хоногт ирнэ`, `Бараа захиалгаар ирдэг. Улаанбаатарт ${formatPrice(DELIVERY.UB.freeFrom)}-өөс дээш бол хүргэлт үнэгүй.`],
            ["02", "21 аймагт хүргэнэ", `Унаагаар, хүргэлтийн төлбөр ${formatPrice(DELIVERY.RURAL.fee)}.`],
            ["03", `${RETURN_DAYS} хоногт солино`, "Размер таараагүй бол өмсөөгүй барааг солиулж, буцааж болно."],
          ].map(([n, t, d], i) => (
            <Reveal key={t} delay={i * 0.08} className="h-full">
              <div className="spot relative h-full overflow-hidden rounded-2xl border border-line bg-mist/60 p-6 transition-colors duration-300 hover:border-blue/50 sm:p-7">
                <span aria-hidden="true" className="display block text-5xl text-blue/25">{n}</span>
                <dt className="display mt-4 text-2xl">{t}</dt>
                <dd className="mt-2 text-mute">{d} <Link href="/shipping" className="link text-ink">Дэлгэрэнгүй</Link></dd>
              </div>
            </Reveal>
          ))}
        </dl>
      </section>

      <section className="wrap pt-20 sm:pt-28" aria-label="BROTHERS">
        <Link href="/products" className="group on-dark relative block overflow-hidden rounded-3xl bg-night px-6 py-14 text-white sm:px-12 sm:py-20">
          <DotField />
          <div aria-hidden="true" className="aurora hue-cycle pointer-events-none absolute inset-0" />
          <div className="relative">
            <LinksMark className="h-10 w-auto transition-transform duration-700 ease-out-soft group-hover:rotate-[24deg] sm:h-12" />
            <p aria-hidden="true" className="outline-word display mt-6 text-[min(19vw,12.5rem)] !leading-[0.9]">BROTHERS</p>
            <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
              <p className="max-w-md text-lg text-white/85">Ах дүүс, найз нөхөдтэйгөө зохицуулж өмсөх хувцас. Бүх цуглуулгыг нэг дороос.</p>
              <span className="btn-primary pointer-events-none">Бүх бараа <ArrowIcon className="size-5 transition-transform duration-300 group-hover:translate-x-1" /></span>
            </div>
          </div>
        </Link>
      </section>
    </>
  );
}
