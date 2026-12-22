import { ShopShell } from "@/components/layout/shop-shell";

// Үнэ үргэлж шинэ байх ёстой тул хуудсуудыг хүсэлт бүрт өгөгдлийн сангаас гаргана
export const dynamic = "force-dynamic";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return <ShopShell>{children}</ShopShell>;
}
