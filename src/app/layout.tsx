import type { Metadata, Viewport } from "next";
import { Commissioner, Oswald } from "next/font/google";
import { SHOP } from "@/config/shop";
import { Providers } from "@/components/layout/providers";
import { THEME_SCRIPT } from "@/components/layout/theme-toggle";
import "./globals.css";

// Энэ хоёр фонтын Ө, Ү (cyrillic-ext), ₮ (latin-ext) glyph бүрэн эсэхийг шалгасан.
// Фонт солихдоо заавал дахин шалгаарай: олон фонтод эдгээр үсэг байдаггүй.
const body = Commissioner({ subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"], variable: "--font-body", display: "swap" });
const head = Oswald({ subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"], variable: "--font-head", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXTAUTH_URL ?? "http://localhost:3000"),
  title: { default: `${SHOP.name}: ${SHOP.tagline}`, template: `%s | ${SHOP.name}` },
  description: SHOP.description,
  openGraph: { type: "website", locale: "mn_MN", siteName: SHOP.name, title: `${SHOP.name}: ${SHOP.tagline}`, description: SHOP.description, images: [{ url: "/images/og.jpg", width: 1200, height: 630, alt: SHOP.name }] },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#0c0d10", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: THEME_SCRIPT нь hydration-аас өмнө "dark" ангийг нэмдэг
    <html lang="mn" className={`${body.variable} ${head.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
