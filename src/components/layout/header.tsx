"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCartCount } from "@/components/cart/store";
import { BagIcon, ChevronIcon, CloseIcon, HeartIcon, MenuIcon, SearchIcon, UserIcon } from "@/components/ui/icons";
import { SearchBox } from "@/components/layout/search-box";
import { LinksMark } from "@/components/ui/logo";
import { ThemeToggle } from "./theme-toggle";

type Props = { signedIn: boolean; isAdmin: boolean; categories: { name: string; slug: string }[] };

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="group relative whitespace-nowrap py-2 font-medium">
      {children}
      <span className="absolute inset-x-0 bottom-1 h-0.5 origin-left scale-x-0 bg-[#6d81ff] transition-transform duration-300 ease-out-soft group-hover:scale-x-100 group-focus-visible:scale-x-100" />
    </Link>
  );
}

function CartLink() {
  const count = useCartCount();
  return (
    <Link href="/cart" data-cart-target className="icon-btn relative hover:bg-white/15" aria-label={count ? `Сагс, ${count} бараа` : "Сагс, хоосон"}>
      <BagIcon className="size-6" />
      {count > 0 && (
        <motion.span key={count} initial={{ scale: 1.7 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 14, delay: 0.1 }} className="absolute right-0 top-0 grid h-5 min-w-5 place-items-center rounded-full bg-blue px-1 text-xs font-bold tabular-nums">
          {count}
        </motion.span>
      )}
    </Link>
  );
}

export function Header({ signedIn, isAdmin, categories }: Props) {
  const [panel, setPanel] = useState<null | "menu" | "search" | "all">(null);
  const pathname = usePathname();
  const header = useRef<HTMLElement>(null);
  const close = () => setPanel(null);
  const toggle = (p: "menu" | "search" | "all") => setPanel((c) => (c === p ? null : p));

  useEffect(() => {
    if (!panel) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPanel(null);
    const onDown = (e: PointerEvent) => !header.current?.contains(e.target as Node) && setPanel(null);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [panel]);

  return (
    <header ref={header} className="on-dark sticky top-0 z-50 bg-night text-white">
      <div className="wrap flex h-16 items-center gap-1 lg:h-[72px] lg:gap-6">
        <button type="button" onClick={() => toggle("menu")} aria-expanded={panel === "menu"} aria-controls="mobile-menu" aria-label={panel === "menu" ? "Цэс хаах" : "Цэс нээх"} className="icon-btn -ml-2.5 hover:bg-white/15 xl:hidden">
          {panel === "menu" ? <CloseIcon className="size-6" /> : <MenuIcon className="size-6" />}
        </button>
        <Link href="/" onClick={close} aria-label="BROTHERS, нүүр хуудас" className="group flex items-center gap-2">
          <LinksMark className="h-7 w-auto transition-transform duration-500 ease-out-soft group-hover:rotate-[24deg]" />
          <span className="font-display text-[1.7rem] font-bold tracking-wide">BROTHERS</span>
        </Link>
        <nav aria-label="Үндсэн цэс" className="ml-4 hidden gap-6 xl:flex">
          {categories.slice(0, 5).map((c) => (
            <NavLink key={c.slug} href={`/products?category=${c.slug}`}>{c.name}</NavLink>
          ))}
          <NavLink href="/products?sale=1">Хямдрал</NavLink>
          {categories.length > 5 && (
            <button type="button" onClick={() => toggle("all")} aria-expanded={panel === "all"} aria-controls="all-categories" className="flex items-center gap-1 whitespace-nowrap py-2 font-medium hover:text-[#8fa0ff]">
              Бүх ангилал <ChevronIcon className={`size-5 transition-transform duration-300 ${panel === "all" ? "rotate-180" : ""}`} />
            </button>
          )}
        </nav>
        <div className="ml-auto flex items-center sm:gap-1">
          {isAdmin && (
            <Link href="/admin" className="btn-light btn-sm mr-1 hidden sm:inline-flex">Админ</Link>
          )}
          <ThemeToggle className="max-sm:hidden" />
          <button type="button" onClick={() => toggle("search")} aria-expanded={panel === "search"} aria-controls="search-panel" aria-label="Хайх" className="icon-btn hover:bg-white/15">
            <SearchIcon className="size-6" />
          </button>
          <Link href="/account/wishlist" aria-label="Хүслийн жагсаалт" className="icon-btn hidden hover:bg-white/15 sm:inline-grid">
            <HeartIcon className="size-6" />
          </Link>
          <Link href={signedIn ? "/account" : "/login"} aria-label={signedIn ? "Миний бүртгэл" : "Нэвтрэх"} className="icon-btn hover:bg-white/15">
            <UserIcon className="size-6" />
          </Link>
          <CartLink />
        </div>
      </div>

      <AnimatePresence initial={false}>
        {panel && (
          <motion.div key={panel + pathname} id={{ menu: "mobile-menu", search: "search-panel", all: "all-categories" }[panel]} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }} className={`absolute inset-x-0 top-full border-t border-white/15 bg-night pb-6 pt-5 shadow-2xl ${panel === "menu" ? "max-h-[calc(100dvh-4rem)] overflow-y-auto" : ""}`}>
            <div className="wrap">
              {panel === "search" ? (
                <div className="mx-auto max-w-3xl"><SearchBox onDone={close} autoFocus /></div>
              ) : panel === "all" ? (
                <nav aria-label="Бүх ангилал">
                  <ul className="grid grid-cols-4 gap-x-8">
                    {categories.map((c) => (
                      <li key={c.slug}><Link href={`/products?category=${c.slug}`} onClick={close} className="display block border-b border-white/15 py-3.5 text-2xl transition-colors hover:text-[#8fa0ff]">{c.name}</Link></li>
                    ))}
                  </ul>
                </nav>
              ) : (
                <nav aria-label="Гар утасны цэс">
                  <ul className="grid grid-cols-2 gap-x-5">
                    {[...categories.map((c) => [c.name, `/products?category=${c.slug}`]), ["Хямдрал", "/products?sale=1"], ["Бүх бараа", "/products"]].map(([label, href]) => (
                      <li key={href}>
                        <Link href={href} onClick={close} className="display block h-full border-b border-white/15 py-3 text-xl sm:text-2xl transition-colors hover:text-[#8fa0ff]">{label}</Link>
                      </li>
                    ))}
                  </ul>
                  <ul className="mt-4 grid grid-cols-2 gap-x-4">
                    {[["Хүслийн жагсаалт", "/account/wishlist"], signedIn ? ["Миний захиалга", "/account/orders"] : ["Захиалга шалгах", "/orders"], ["Хүргэлт, буцаалт", "/shipping"], ["Холбоо барих", "/contact"], ...(isAdmin ? [["Админ", "/admin"]] : [])].map(([label, href]) => (
                      <li key={href}>
                        <Link href={href} onClick={close} className="block py-2.5 hover:underline">{label}</Link>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 flex items-center gap-3 border-t border-white/15 pt-4 sm:hidden">
                    <ThemeToggle className="border border-white/25" />
                    <span className="font-medium">Цайвар / бараан горим</span>
                  </div>
                </nav>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
