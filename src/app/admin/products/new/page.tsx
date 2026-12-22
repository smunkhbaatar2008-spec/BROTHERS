import type { Metadata } from "next";
import { ProductForm } from "@/components/admin/product-form";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Бараа нэмэх" };

export default async function NewProduct() {
  await requireAdmin();
  const categories = await db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } });
  return (
    <>
      <h1 className="h-section">Бараа нэмэх</h1>
      <ProductForm categories={categories} product={{ id: null, name: "", slug: "", description: "", material: "", categoryId: "", price: null, salePrice: null, isActive: true, images: [], variants: [{ size: "", colorName: "Хар", colorHex: "#17181b" }] }} />
    </>
  );
}
