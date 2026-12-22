import type { Metadata } from "next";
import Image from "next/image";
import { deleteCategory } from "@/actions/admin";
import { ConfirmButton } from "@/components/admin/controls";
import { CategoryDialog } from "@/components/admin/dialogs";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Ангилал" };

export default async function AdminCategories() {
  await requireAdmin();
  const categories = await db.category.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { products: true } } } });
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="h-section">Ангилал</h1><CategoryDialog /></div>
      <div className="mt-6 overflow-x-auto rounded-xl border border-line bg-white">
        <table className="table">
          <thead><tr><th scope="col">Нэр</th><th scope="col">Тайлбар</th><th scope="col">Бараа</th><th scope="col">Эрэмбэ</th><th scope="col"><span className="sr-only">Үйлдэл</span></th></tr></thead>
          <tbody>
            {categories.map(({ _count, ...c }) => (
              <tr key={c.id}>
                <td><span className="flex min-w-48 items-center gap-3 font-semibold"><span className="relative h-14 w-11 shrink-0 overflow-hidden rounded bg-mist">{c.image && <Image src={c.image} alt="" fill sizes="44px" className="object-cover" />}</span>{c.name}</span></td>
                <td className="min-w-48">{c.description}</td>
                <td className="tabular-nums">{_count.products}</td>
                <td className="tabular-nums">{c.sortOrder}</td>
                <td><div className="flex justify-end gap-2"><CategoryDialog category={c} /><ConfirmButton action={deleteCategory.bind(null, c.id)} title={`«${c.name}» устгах уу?`} text="Бараатай ангиллыг устгах боломжгүй. Эхлээд барааг нь өөр ангилал руу шилжүүлнэ." confirm="Устгах">Устгах</ConfirmButton></div></td>
              </tr>
            ))}
          </tbody>
        </table>
        {categories.length === 0 && <p className="p-8 text-center text-mute">Ангилал алга. «Ангилал нэмэх» дарж эхлээрэй.</p>}
      </div>
    </>
  );
}
