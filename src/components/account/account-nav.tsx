"use client";

import { signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [["Профайл", "/account"], ["Захиалгууд", "/account/orders"], ["Хүслийн жагсаалт", "/account/wishlist"]];

export function AccountNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Миний бүртгэл" className="mb-8 flex flex-wrap items-center gap-2">
      {LINKS.map(([label, href]) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className={`chip ${pathname === href ? "chip-on" : ""}`}>{label}</Link>)}
      <button type="button" onClick={() => signOut({ callbackUrl: "/" })} className="chip sm:ml-auto">Гарах</button>
    </nav>
  );
}
