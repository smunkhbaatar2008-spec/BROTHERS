"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { ArrowIcon } from "@/components/ui/icons";

// Сайт дотор өмнө нь байсан хуудас. Layout солигдоход ч хадгалагдана.
let current: string | null = null;
let previous: string | null = null;
/** Эргэж очих утгагүй хуудсууд: дууссан захиалгын форм, нэвтрэлт */
const ONE_WAY = /^\/(checkout|login|register)/;

/** Өмнөх хуудас руу буцна. Шууд холбоосоор орж ирсэн бол дээд түвшний хуудас руу очно. */
export function BackButton({ root }: { root: "/" | "/admin" }) {
  const pathname = usePathname();
  const router = useRouter();
  useEffect(() => {
    if (current === pathname) return;
    previous = current;
    current = pathname;
  }, [pathname]);

  if (pathname === root) return null;
  const parent = pathname.slice(0, pathname.lastIndexOf("/"));
  const fallback = parent.length > root.length ? parent : root;
  return (
    <Link
      href={fallback}
      onClick={(e) => {
        const history = (window as { navigation?: { canGoBack?: boolean } }).navigation;
        if (e.ctrlKey || e.metaKey || e.shiftKey || !previous || ONE_WAY.test(previous) || history?.canGoBack === false) return;
        e.preventDefault();
        router.back();
      }}
      className="group inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-white py-1.5 pl-3 pr-4 font-semibold text-ink transition-colors hover:border-ink"
    >
      <ArrowIcon className="size-5 rotate-180 transition-transform duration-300 group-hover:-translate-x-1" /> Буцах
    </Link>
  );
}
