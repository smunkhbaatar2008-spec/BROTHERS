import Image from "next/image";
import Link from "next/link";
import { ArrowIcon } from "@/components/ui/icons";

type Item = { id: string; slug: string; name: string; image: string | null; count: number };

const PER_ROW = 6;

/** Том дэлгэцэд заасан ангилал нь дэлгэгдэж, эгнээнийх нь бусад шахагдана. Утсан дээр энгийн хавтан. */
export function CategoryStrip({ items }: { items: Item[] }) {
  const count = Math.max(1, Math.ceil(items.length / PER_ROW));
  const size = Math.ceil(items.length / count);
  const rows = Array.from({ length: count }, (_, r) => items.slice(r * size, (r + 1) * size));
  return (
    <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-1 lg:gap-3">
      {rows.map((row, r) => (
        <ul key={r} className={`contents lg:flex lg:gap-3 ${count > 1 ? "lg:h-80" : "lg:h-[30rem]"}`}>
          {row.map((c, i) => {
            const open = i === (r % 2 ? row.length - 1 : 0);
            return (
              <li key={c.id} className={`min-w-0 lg:flex-1 lg:transition-[flex-grow] lg:duration-500 lg:ease-out-soft lg:hover:!grow-[2.2] lg:has-focus-visible:!grow-[2.2] ${r === 0 && i === 0 && items.length % 2 ? "max-lg:col-span-2" : ""} ${open ? "lg:grow-[2.2] lg:[ul:has(li:hover)_&]:grow" : ""}`}>
                <Link href={`/products?category=${c.slug}`} className="spot group relative block h-52 overflow-hidden rounded-xl bg-mist sm:h-72 lg:h-full">
                  {c.image && <Image src={c.image} alt="" fill sizes="(min-width: 1024px) 30vw, 50vw" className="object-cover object-[50%_42%] transition-transform duration-700 ease-out-soft group-hover:scale-105" />}
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-night/90 via-night/55 to-transparent p-4 pt-20 text-white">
                    <span className="display block text-xl sm:text-2xl">{c.name}</span>
                    <span className="mt-1 block text-sm text-white/90">{c.count} бараа</span>
                  </span>
                  <span className="absolute right-3 top-3 grid size-10 place-items-center rounded-full bg-paper text-ink transition-colors duration-300 group-hover:bg-blue group-hover:text-white max-sm:hidden"><ArrowIcon className="size-5" /></span>
                </Link>
              </li>
            );
          })}
        </ul>
      ))}
    </div>
  );
}
