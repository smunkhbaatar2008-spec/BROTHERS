import type { Metadata } from "next";
import Link from "next/link";
import { AdminNav } from "@/components/admin/admin-nav";
import { DotField } from "@/components/fx/dot-field";
import { BackButton } from "@/components/layout/back-button";
import { PointerGlow } from "@/components/fx/pointer-glow";
import { LinksMark } from "@/components/ui/logo";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { default: "Админ", template: "%s | BROTHERS админ" }, robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const [newOrders, unread] = await Promise.all([db.order.count({ where: { status: "PENDING" } }), db.contactMessage.count({ where: { isRead: false } })]);
  return (
    <div className="theme-light min-h-dvh bg-[#f6f7f9] text-ink lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <PointerGlow />
      <aside className="on-dark relative bg-ink text-white lg:sticky lg:top-0 lg:h-dvh">
        <DotField />
        <div className="relative flex items-center justify-between gap-3 px-4 pt-3 lg:block lg:px-6 lg:pt-6">
          <Link href="/admin" className="flex items-center gap-2"><LinksMark /><span className="font-display text-2xl font-bold tracking-wide">BROTHERS</span></Link>
          <Link href="/" className="py-2 text-sm text-white/85 underline underline-offset-4 hover:text-white lg:mt-2 lg:inline-block">Дэлгүүрийг харах</Link>
        </div>
        <AdminNav newOrders={newOrders} unread={unread} />
      </aside>
      <main className="min-w-0 px-4 py-7 sm:px-8 sm:py-9"><div className="mb-5 empty:hidden"><BackButton root="/admin" /></div>{children}</main>
    </div>
  );
}
