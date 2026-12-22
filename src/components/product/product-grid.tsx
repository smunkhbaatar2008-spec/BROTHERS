import { Reveal } from "@/components/ui/reveal";
import type { ProductCardData } from "@/server/catalog";
import { ProductCard } from "./product-card";

const WIDE = { 3: "", 4: "lg:grid-cols-4", 5: "lg:grid-cols-5" };
const GRID = "grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3";

export function ProductGrid({ products, wishlist, columns = 4, priority = 0 }: { products: ProductCardData[]; wishlist: string[]; columns?: keyof typeof WIDE; priority?: number }) {
  return (
    <ul className={`${GRID} ${WIDE[columns]}`}>
      {products.map((p, i) => (
        <li key={p.id}>
          {i < priority ? (
            <ProductCard product={p} wished={wishlist.includes(p.id)} priority />
          ) : (
            <Reveal delay={(i % columns) * 0.06}><ProductCard product={p} wished={wishlist.includes(p.id)} /></Reveal>
          )}
        </li>
      ))}
    </ul>
  );
}

export function GridSkeleton({ count = 8, columns = 4 }: { count?: number; columns?: keyof typeof WIDE }) {
  return (
    <div role="status" className={`${GRID} ${WIDE[columns]}`}>
      <span className="sr-only">Бараа ачаалж байна</span>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} aria-hidden="true">
          <div className="skeleton aspect-[4/5] rounded-md" />
          <div className="skeleton mt-3 h-5 w-3/4 rounded" />
          <div className="skeleton mt-2 h-5 w-1/3 rounded" />
        </div>
      ))}
    </div>
  );
}
