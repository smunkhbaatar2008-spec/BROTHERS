import Link from "next/link";
import { DotField } from "@/components/fx/dot-field";
import { LinksMark } from "@/components/ui/logo";
import { SHOP } from "@/config/shop";

const COLUMNS = [
  { title: "Дэлгүүр", links: [["Бүх бараа", "/products"], ["Хямдрал", "/products?sale=1"]] },
  { title: "Тусламж", links: [["Түгээмэл асуулт", "/faq"], ["Хүргэлт ба буцаалт", "/shipping"], ["Холбоо барих", "/contact"]] },
  { title: "BROTHERS", links: [["Бидний тухай", "/about"], ["Миний бүртгэл", "/account"], ["Захиалга шалгах", "/orders"]] },
];

export function Footer() {
  return (
    <footer className="on-dark relative mt-24 bg-night text-white">
      <DotField />
      <div className="wrap relative grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div>
          <p className="flex items-center gap-2.5">
            <LinksMark className="h-8 w-auto" />
            <span className="font-display text-3xl font-bold tracking-wide">BROTHERS</span>
          </p>
          <address className="mt-5 space-y-1.5 not-italic text-white/80">
            <p><a className="hover:text-white hover:underline" href={`tel:+976${SHOP.phone.replace(/\D/g, "")}`}>{SHOP.phone}</a></p>
            <p><a className="hover:text-white hover:underline" href={`mailto:${SHOP.email}`}>{SHOP.email}</a></p>
            <p>{SHOP.address}</p>
            <p>{SHOP.hours}</p>
          </address>
        </div>
        {COLUMNS.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2 className="font-semibold">{c.title}</h2>
            <ul className="mt-3">
              {c.links.map(([label, href]) => (
                <li key={href}><Link href={href} className="inline-block py-1.5 text-white/80 transition-colors hover:text-white hover:underline">{label}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="relative border-t border-white/15">
        <div className="wrap flex flex-wrap items-center justify-between gap-4 py-5 text-sm text-white/75">
          <p>© {new Date().getFullYear()} {SHOP.name}</p>
          <ul className="flex gap-5">
            {SHOP.socials.map((s) => (
              <li key={s.name}><a href={s.url} target="_blank" rel="noreferrer" className="py-2 hover:text-white hover:underline">{s.name}</a></li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
