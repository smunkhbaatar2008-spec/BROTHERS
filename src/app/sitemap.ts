import type { MetadataRoute } from "next";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
  const [products, categories] = await Promise.all([db.product.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }), db.category.findMany({ select: { slug: true } })]);
  return [
    ...["", "/products", "/about", "/contact", "/faq", "/shipping"].map((p) => ({ url: base + p })),
    ...categories.map((c) => ({ url: `${base}/products?category=${c.slug}` })),
    ...products.map((p) => ({ url: `${base}/products/${p.slug}`, lastModified: p.updatedAt })),
  ];
}
