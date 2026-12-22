import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { deleteProduct } from "@/actions/admin";
import { ConfirmButton } from "@/components/admin/controls";
import { AdminSearch, Pager } from "@/components/admin/list-tools";
import { Badge } from "@/components/ui/bits";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { matchProducts } from "@/server/catalog";
import { formatPrice } from "@/lib/format";

export const metadata: Metadata = { title: "Бараа" };
const SIZE = 20;

export default async function AdminProducts({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const q = String(sp.q ?? "").slice(0, 80);
  const where = q ? { id: { in: (await matchProducts(q, true)).ids } } : {};
  const total = await db.product.count({ where });
  const pages = Math.max(1, Math.ceil(total / SIZE));
  const page = Math.min(pages, Math.max(1, Number(sp.page) || 1));
  const products = await db.product.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * SIZE, take: SIZE, include: { category: true, images: { orderBy: { sortOrder: "asc" }, take: 1 } } });
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="h-section">Бараа</h1><Link href="/admin/products/new" className="btn-primary">Бараа нэмэх</Link></div>
      <AdminSearch action="/admin/products" q={q} placeholder="Барааны нэр, өнгө" />
      <div className="mt-5 overflow-x-auto rounded-xl border border-line bg-white">
        <table className="table">
          <thead><tr><th scope="col">Бараа</th><th scope="col">Ангилал</th><th scope="col">Үнэ</th><th scope="col">Төлөв</th><th scope="col"><span className="sr-only">Үйлдэл</span></th></tr></thead>
          <tbody>
            {products.map((p) => {
              return (
                <tr key={p.id}>
                  <td><Link href={`/admin/products/${p.id}`} className="flex min-w-56 items-center gap-3 font-semibold hover:text-blue"><span className="relative h-14 w-11 shrink-0 overflow-hidden rounded bg-mist">{p.images[0] && <Image src={p.images[0].url} alt="" fill sizes="44px" className="object-cover" />}</span>{p.name}</Link></td>
                  <td>{p.category.name}</td>
                  <td className="whitespace-nowrap tabular-nums">{formatPrice(p.finalPrice)}{p.salePrice !== null && <s className="block text-mute">{formatPrice(p.price)}</s>}</td>
                  <td>{p.isActive ? <Badge tone="ok">Зарагдаж байна</Badge> : <Badge>Нуусан</Badge>}</td>
                  <td><div className="flex justify-end gap-2"><Link href={`/admin/products/${p.id}`} className="btn-outline btn-sm">Засах</Link><ConfirmButton action={deleteProduct.bind(null, p.id)} title={`«${p.name}» устгах уу?`} text="Бараа, зураг, сэтгэгдэл бүрмөсөн устна. Өмнөх захиалгууд хэвээр үлдэнэ. Түр нуух бол засах хэсгээс «Дэлгүүрт харуулах»-ыг болиулаарай." confirm="Устгах">Устгах</ConfirmButton></div></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {products.length === 0 && <p className="p-8 text-center text-mute">{q ? "Хайлтад тохирох бараа алга." : "Бараа алга. «Бараа нэмэх» дарж эхлээрэй."}</p>}
      </div>
      <Pager page={page} pages={pages} href={(n) => `/admin/products?${new URLSearchParams({ ...(q ? { q } : {}), page: String(n) })}`} />
    </>
  );
}
