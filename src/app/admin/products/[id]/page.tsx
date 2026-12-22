import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Бараа засах" };

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const [p, categories] = await Promise.all([
    db.product.findUnique({ where: { id }, include: { images: { orderBy: { sortOrder: "asc" } }, variants: { orderBy: { sortOrder: "asc" } } } }),
    db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!p) notFound();
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="h-section">{p.name}</h1>{p.isActive && <Link href={`/products/${p.slug}`} className="link">Дэлгүүрт харах</Link>}</div>
      <ProductForm
        key={p.updatedAt.toISOString()}
        categories={categories}
        product={{ id: p.id, name: p.name, slug: p.slug, description: p.description, material: p.material, categoryId: p.categoryId, price: p.price, salePrice: p.salePrice, isActive: p.isActive, images: p.images.map((i) => ({ url: i.url, colorName: i.colorName ?? "" })), variants: p.variants.map((v) => ({ id: v.id, size: v.size, colorName: v.colorName, colorHex: v.colorHex })) }}
      />
    </>
  );
}
