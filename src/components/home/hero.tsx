import Link from "next/link";
import { LiveText } from "@/components/fx/live-text";
import { Threads } from "@/components/fx/threads";
import { SearchBox } from "@/components/layout/search-box";
import { ArrowIcon } from "@/components/ui/icons";
import { LEAD_DAYS, RETURN_DAYS } from "@/config/shop";
import { HeroVisual } from "./hero-visual";

const d = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;

/** Текст зүүн, гинж баруун талд. Дэвсгэрийн утаснууд өнгөө удаан сольж, туяа хөвнө. */
export function Hero({ total }: { total: number }) {
  return (
    <section id="hero" className="on-dark relative z-10 overflow-hidden bg-night text-white">
      <Threads className="hue-cycle" />
      <div aria-hidden="true" className="aurora pointer-events-none absolute inset-0 opacity-70" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-night/80 to-transparent" />

      <div className="wrap relative grid items-center gap-x-8 pb-14 lg:min-h-[min(54rem,calc(100dvh-72px))] lg:grid-cols-[1.2fr_1fr] lg:pb-0">
        <div className="relative z-10 order-2 lg:order-1 lg:py-14">
          <p className="hero-in inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/[0.06] px-4 py-1.5 text-sm font-semibold backdrop-blur-md" style={d(0)}>
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#8fa0ff] opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-[#8fa0ff]" />
            </span>
            Шинэ цуглуулга · {new Date().getFullYear()}
          </p>
          <h1 className="hero-in display mt-5 text-[min(14.6vw,7rem)] !leading-[1.04] lg:text-[min(7.4vw,7.25rem)]" style={d(0.08)}>
            <LiveText lines={["Ах дүүс", "шиг салшгүй"]} />
          </h1>
          <p className="hero-in mt-6 max-w-md text-lg leading-relaxed text-white/85" style={d(0.16)}>
            Хоорондоо зохицсон худи, пүүз, цүнх. Захиалгаар {LEAD_DAYS.min}–{LEAD_DAYS.max} хоногт ирж, 21 аймагт хүргэнэ.
          </p>
          <div className="hero-in mt-7 max-w-[34rem]" style={d(0.22)}><SearchBox large /></div>
          <div className="hero-in mt-5 flex flex-wrap gap-3" style={d(0.28)}>
            <Link href="/products" className="btn-primary group shadow-[0_10px_40px_-10px_rgb(35_64_255/0.9)]">
              Дэлгүүр хэсэх <ArrowIcon className="size-5 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <Link href="/products?sale=1" className="btn-light">Хямдрал үзэх</Link>
          </div>
          <dl className="hero-in mt-9 grid max-w-[34rem] grid-cols-3 divide-x divide-white/15 border-t border-white/15 pt-5" style={d(0.34)}>
            {[[`${total}+`, "бараа"], ["21", "аймагт хүргэнэ"], [`${RETURN_DAYS}`, "хоногт солино"]].map(([n, label]) => (
              <div key={label} className="px-4 first:pl-0">
                <dt className="sr-only">{label}</dt>
                <dd className="display text-3xl sm:text-4xl">{n}</dd>
                <dd className="mt-1 text-sm text-white/70">{label}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="hero-in order-1 h-[15.5rem] sm:h-[22rem] lg:order-2 lg:h-[min(38rem,72dvh)]" style={d(0.12)}>
          <HeroVisual />
        </div>
      </div>
    </section>
  );
}
