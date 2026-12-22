import Image from "next/image";
import Link from "next/link";
import { DELIVERY } from "@/config/shop";
import type { DeliveryMethod } from "@/lib/constants";
import { arrivalRange, formatPrice } from "@/lib/format";
import type { FullOrder } from "@/server/orders";

export function OrderItems({ order }: { order: FullOrder }) {
  return (
    <>
      <ul className="divide-y divide-line">
        {order.items.map((i) => (
          <li key={i.id} className="flex gap-4 py-4 first:pt-0">
            <span className="relative aspect-[4/5] w-16 shrink-0 overflow-hidden rounded bg-mist">{i.image && <Image src={i.image} alt="" fill sizes="64px" className="object-cover" />}</span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{i.product?.isActive ? <Link href={`/products/${i.product.slug}`} className="underline-offset-4 hover:text-blue hover:underline">{i.productName}</Link> : i.productName}</p>
              <p className="text-mute">{i.colorName}, {i.size}</p>
              <p className="text-mute tabular-nums">{formatPrice(i.unitPrice)} × {i.quantity}</p>
            </div>
            <p className="font-semibold tabular-nums">{formatPrice(i.unitPrice * i.quantity)}</p>
          </li>
        ))}
      </ul>
      <dl className="space-y-2 border-t border-line pt-4 tabular-nums">
        <div className="flex justify-between"><dt>Барааны дүн</dt><dd>{formatPrice(order.subtotal)}</dd></div>
        {order.discount > 0 && <div className="flex justify-between text-blue"><dt>Купон {order.couponCode}</dt><dd>−{formatPrice(order.discount)}</dd></div>}
        <div className="flex justify-between"><dt>Хүргэлт</dt><dd>{order.deliveryFee ? formatPrice(order.deliveryFee) : "Үнэгүй"}</dd></div>
        <div className="flex justify-between border-t border-line pt-3 text-xl font-bold"><dt>Нийт</dt><dd>{formatPrice(order.total)}</dd></div>
      </dl>
    </>
  );
}

export function OrderRecipient({ order }: { order: FullOrder }) {
  const address = [order.city, order.district, order.address].filter(Boolean).join(", ");
  const rows: [string, string | null][] = [["Нэр", order.customerName], ["Утас", order.phone], ["Имэйл", order.email], ["Хүргэлт", DELIVERY[order.deliveryMethod as DeliveryMethod]?.label ?? order.deliveryMethod], ["Ирэх хугацаа", ["DELIVERED", "CANCELLED"].includes(order.status) ? null : arrivalRange(order.createdAt)], ["Хаяг", address], ["Тэмдэглэл", order.note]];
  return (
    <dl className="space-y-3">
      {rows.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt className="text-sm text-mute">{k}</dt><dd className="break-words">{v}</dd></div>)}
    </dl>
  );
}
