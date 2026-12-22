import Link from "next/link";
import { LiveText } from "@/components/fx/live-text";
import { Threads } from "@/components/fx/threads";
import { SearchBox } from "@/components/layout/search-box";
import { LEAD_DAYS } from "@/config/shop";
import { HeroVisual } from "./hero-visual";

/** Текст зүүн, гинж баруун талд, тус тусын баганад: бие биеийнхээ дээр гарахгүй */
export function Hero() {
  return (
    <section id="hero" className="on-dark relative z-10 bg-ink text-white">
      <Threads />
      <div className="wrap relative grid items-center gap-x-8 pb-14 lg:min-h-[min(52rem,calc(100dvh-72px))] lg:grid-cols-[1.2fr_1fr] lg:pb-0">
        <div className="relative z-10 order-2 lg:order-1 lg:py-12">
          <h1 className="display text-[min(14.6vw,7rem)] !leading-[1.06] lg:text-[min(7.4vw,7.25rem)]">
            <LiveText lines={["Ах дүүс", "шиг салшгүй"]} />
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-white/90">
            Хоорондоо зохицсон худи, пүүз, цүнх. Захиалгаар {LEAD_DAYS.min}–{LEAD_DAYS.max} хоногт ирж, 21 аймагт хүргэнэ.
          </p>
          <div className="mt-7 max-w-[34rem]"><SearchBox large /></div>
          <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1">
            {[["Бүх бараа", "/products"], ["Хямдрал", "/products?sale=1"]].map(([label, href]) => (
              <Link key={href} href={href} className="inline-flex min-h-11 items-center font-semibold underline decoration-white/40 underline-offset-[6px] transition-colors hover:decoration-white">{label}</Link>
            ))}
          </p>
        </div>
        <div className="order-1 h-[15.5rem] sm:h-[22rem] lg:order-2 lg:h-[min(38rem,72dvh)]">
          <HeroVisual />
        </div>
      </div>
    </section>
  );
}
