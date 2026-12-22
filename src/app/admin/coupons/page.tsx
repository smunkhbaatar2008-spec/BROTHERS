import type { Metadata } from "next";
import { deleteCoupon } from "@/actions/admin";
import { ConfirmButton } from "@/components/admin/controls";
import { CouponDialog } from "@/components/admin/dialogs";
import { Badge } from "@/components/ui/bits";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { dayKey, formatDate, formatPrice } from "@/lib/format";

export const metadata: Metadata = { title: "Купон" };

export default async function AdminCoupons() {
  await requireAdmin();
  const coupons = await db.coupon.findMany({ orderBy: { createdAt: "desc" } });
  const now = new Date();
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="h-section">Купон</h1><CouponDialog /></div>
      <div className="mt-6 overflow-x-auto rounded-xl border border-line bg-white">
        <table className="table">
          <thead><tr><th scope="col">Код</th><th scope="col">Хямдрал</th><th scope="col">Доод дүн</th><th scope="col">Ашигласан</th><th scope="col">Дуусах</th><th scope="col">Төлөв</th><th scope="col"><span className="sr-only">Үйлдэл</span></th></tr></thead>
          <tbody>
            {coupons.map((c) => (
              <tr key={c.id}>
                <td className="font-bold">{c.code}</td>
                <td className="tabular-nums">{c.type === "PERCENT" ? `${c.value}%` : formatPrice(c.value)}</td>
                <td className="tabular-nums">{formatPrice(c.minSubtotal)}</td>
                <td className="tabular-nums">{c.usedCount} / {c.maxUses ?? "∞"}</td>
                <td className="whitespace-nowrap">{c.expiresAt ? formatDate(c.expiresAt) : "Хугацаагүй"}</td>
                <td>{!c.isActive ? <Badge>Идэвхгүй</Badge> : c.expiresAt && c.expiresAt < now ? <Badge tone="danger">Хугацаа дууссан</Badge> : c.maxUses !== null && c.usedCount >= c.maxUses ? <Badge tone="danger">Дууссан</Badge> : <Badge tone="ok">Идэвхтэй</Badge>}</td>
                <td><div className="flex justify-end gap-2"><CouponDialog coupon={{ ...c, expiresAt: c.expiresAt ? dayKey(c.expiresAt) : "" }} /><ConfirmButton action={deleteCoupon.bind(null, c.id)} title={`«${c.code}» устгах уу?`} text="Купон бүрмөсөн устна. Өмнөх захиалгад ашигласан хямдрал хэвээр үлдэнэ." confirm="Устгах">Устгах</ConfirmButton></div></td>
              </tr>
            ))}
          </tbody>
        </table>
        {coupons.length === 0 && <p className="p-8 text-center text-mute">Купон алга. «Купон нэмэх» дарж үүсгээрэй.</p>}
      </div>
    </>
  );
}
