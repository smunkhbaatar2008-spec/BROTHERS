import type { Metadata } from "next";
import { ProductGrid } from "@/components/product/product-grid";
import { EmptyState } from "@/components/ui/bits";
import { requireUser } from "@/lib/auth";
import { getCards, getWishlistIds } from "@/server/catalog";

export const metadata: Metadata = { title: "Хүслийн жагсаалт", robots: { index: false } };

export default async function WishlistPage() {
  const user = await requireUser("/account/wishlist");
  const ids = await getWishlistIds(user.id);
  const products = await getCards({ where: { id: { in: ids } }, orderBy: { createdAt: "desc" } });
  return (
    <>
      <h1 className="h-page mb-8">Хүслийн жагсаалт</h1>
      {products.length ? <ProductGrid products={products} wishlist={ids} priority={4} /> : <EmptyState title="Жагсаалт хоосон" text="Барааны зураг дээрх зүрхэн товчийг дарж дараа үзэхээр хадгалаарай." action={{ label: "Бараа үзэх", href: "/products" }} />}
    </>
  );
}
