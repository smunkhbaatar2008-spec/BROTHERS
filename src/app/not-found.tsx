import type { Metadata } from "next";
import { NotFoundView } from "@/components/layout/not-found-view";
import { ShopShell } from "@/components/layout/shop-shell";

export const metadata: Metadata = { title: "Хуудас олдсонгүй", robots: { index: false } };
export const dynamic = "force-dynamic";

export default function NotFound() {
  return (
    <ShopShell>
      <NotFoundView />
    </ShopShell>
  );
}
