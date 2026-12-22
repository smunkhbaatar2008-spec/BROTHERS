import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";
import { GridSkeleton, ProductGrid } from "@/components/product/product-grid";
import { ProductView } from "@/components/product/product-view";
import { ReviewForm } from "@/components/product/review-form";
import { SampleTag, Stars } from "@/components/ui/bits";
import { getUser } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { getCards, getProduct, getWishlistIds } from "@/server/catalog";
import { canReview } from "@/server/reviews";

type Props = { params: Promise<{ slug: string }> };
const load = cache(getProduct);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await load((await params).slug);
  if (!p) return { title: "Бараа олдсонгүй" };
  return { title: p.name, description: p.description.slice(0, 160), alternates: { canonical: `/products/${p.slug}` }, openGraph: { title: p.name, description: p.description.slice(0, 160), images: p.images.slice(0, 1).map((i) => ({ url: i.url, alt: p.name })) } };
}

async function Related({ productId, categoryId, userId }: { productId: string; categoryId: string; userId?: string }) {
  const [same, other, wishlist] = await Promise.all([
    getCards({ where: { categoryId, id: { not: productId } }, take: 4, orderBy: { createdAt: "desc" } }),
    getCards({ where: { categoryId: { not: categoryId } }, take: 4, orderBy: { createdAt: "desc" } }),
    getWishlistIds(userId),
  ]);
  return <ProductGrid products={[...same, ...other].slice(0, 4)} wishlist={wishlist} />;
}

export default async function ProductPage({ params }: Props) {
  const p = await load((await params).slug);
  if (!p) notFound();
  const user = await getUser();
  const [wishlist, reviewable] = await Promise.all([getWishlistIds(user?.id), user ? canReview(user.id, p.id) : false]);
  const avg = p.reviews.length ? p.reviews.reduce((s, r) => s + r.rating, 0) / p.reviews.length : 0;
  const real = p.reviews.filter((r) => !r.isSample);

  // Зохиомол «жишээ» үнэлгээг хайлтын системд хэзээ ч дамжуулахгүй
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description,
    image: p.images.map((i) => new URL(i.url, process.env.NEXTAUTH_URL ?? "http://localhost:3000").href),
    brand: { "@type": "Brand", name: "BROTHERS" },
    offers: { "@type": "Offer", priceCurrency: "MNT", price: p.finalPrice, availability: "https://schema.org/MadeToOrder" },
    ...(real.length ? { aggregateRating: { "@type": "AggregateRating", ratingValue: (real.reduce((s, r) => s + r.rating, 0) / real.length).toFixed(1), reviewCount: real.length } } : {}),
  };

  return (
    <div className="wrap pt-6 sm:pt-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav aria-label="Байршил" className="mb-5 text-sm text-mute">
        <ol className="flex flex-wrap gap-x-2">
          <li><Link href="/products" className="link">Бүх бараа</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href={`/products?category=${p.category.slug}`} className="link">{p.category.name}</Link></li>
        </ol>
      </nav>

      <ProductView
        product={{ id: p.id, name: p.name, price: p.price, salePrice: p.salePrice }}
        images={p.images.map(({ url, alt, colorName }) => ({ url, alt: alt || p.name, colorName }))}
        variants={p.variants.map(({ id, size, colorName, colorHex }) => ({ id, size, colorName, colorHex }))}
        wished={wishlist.includes(p.id)}
        header={
          <>
            <h1 className="h-section break-words">{p.name}</h1>
            {p.reviews.length > 0 && (
              <a href="#reviews" className="mt-3 inline-flex items-center gap-2 text-mute hover:underline">
                <Stars value={avg} /> {avg.toFixed(1)}, {p.reviews.length} үнэлгээ {real.length < p.reviews.length && <SampleTag />}
              </a>
            )}
          </>
        }
      >
        <div className="mt-7 border-t border-line pt-6">
          <p className="max-w-[60ch] text-lg leading-relaxed">{p.description}</p>
          {p.material && <p className="mt-4"><span className="font-semibold">Материал: </span>{p.material}</p>}
        </div>
      </ProductView>

      <section id="reviews" aria-labelledby="reviews-h" className="scroll-mt-24 pt-20">
        <h2 id="reviews-h" className="h-section">Үнэлгээ</h2>
        <div className="mt-7 grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:gap-14">
          {p.reviews.length ? (
            <ul className="divide-y divide-line border-y border-line">
              {p.reviews.map((r) => (
                <li key={r.id} className="py-5">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <Stars value={r.rating} /><span className="font-semibold">{r.authorName}</span>
                    {r.isSample ? <SampleTag>Жишээ сэтгэгдэл</SampleTag> : <span className="text-sm text-mute">Худалдан авсан, {formatDate(r.createdAt)}</span>}
                  </div>
                  <p className="mt-2 max-w-[65ch] whitespace-pre-line leading-relaxed">{r.comment}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-mute">Энэ бараанд үнэлгээ хараахан алга.</p>
          )}
          <div>{reviewable ? <ReviewForm productId={p.id} /> : <p className="rounded-lg bg-mist p-5 text-mute">Барааг худалдаж аваад хүлээн авсны дараа энд үнэлгээ бичиж болно.</p>}</div>
        </div>
      </section>

      <section aria-labelledby="related-h" className="pt-20">
        <h2 id="related-h" className="h-section mb-7">Төстэй бараа</h2>
        <Suspense fallback={<GridSkeleton count={4} />}><Related productId={p.id} categoryId={p.categoryId} userId={user?.id} /></Suspense>
      </section>
    </div>
  );
}
