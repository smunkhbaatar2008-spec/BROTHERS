"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function AdminNav({ newOrders, unread }: { newOrders: number; unread: number }) {
  const pathname = usePathname();
  const links: [string, string, number?][] = [["Тойм", "/admin"], ["Захиалга", "/admin/orders", newOrders], ["Бараа", "/admin/products"], ["Ангилал", "/admin/categories"], ["Купон", "/admin/coupons"], ["Зурвас, сэтгэгдэл", "/admin/messages", unread]];
  return (
    <nav aria-label="Админ цэс" className="relative flex gap-1 overflow-x-auto p-2 lg:flex-col lg:p-4">
      {links.map(([label, href, count]) => {
        const on = href === "/admin" ? pathname === href : pathname.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={on ? "page" : undefined} className={`flex min-h-11 items-center justify-between gap-2 whitespace-nowrap rounded-lg px-3.5 font-medium transition-colors ${on ? "bg-white text-ink" : "text-white/85 hover:bg-white/15 hover:text-white"}`}>
            {label}{count ? <span className="grid h-6 min-w-6 place-items-center rounded-full bg-blue px-1.5 text-sm font-bold text-white tabular-nums">{count}</span> : null}
          </Link>
        );
      })}
    </nav>
  );
}
