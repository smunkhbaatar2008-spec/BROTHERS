import { getUser } from "@/lib/auth";
import { getCategories } from "@/server/catalog";
import { DotField } from "@/components/fx/dot-field";
import { PointerGlow } from "@/components/fx/pointer-glow";
import { BackButton } from "./back-button";
import { Footer } from "./footer";
import { Header } from "./header";

export async function ShopShell({ children }: { children: React.ReactNode }) {
  const [user, categories] = await Promise.all([getUser(), getCategories()]);
  return (
    <div className="flex min-h-dvh flex-col">
      <PointerGlow />
      <DotField tone="paper" className="fixed inset-0 -z-10" />
      <a href="#main" className="btn-primary sr-only !fixed left-4 top-4 z-[100] focus:not-sr-only focus:!px-6 focus:!py-3">
        Үндсэн хэсэг рүү очих
      </a>
      <Header signedIn={Boolean(user)} isAdmin={user?.role === "ADMIN"} categories={categories.map(({ name, slug }) => ({ name, slug }))} />
      <main id="main" tabIndex={-1} className="relative flex-1 outline-none">
        <div className="wrap pt-5 empty:hidden"><BackButton root="/" /></div>
        {children}
      </main>
      <Footer />
    </div>
  );
}
