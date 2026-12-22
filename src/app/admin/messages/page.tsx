import type { Metadata } from "next";
import Link from "next/link";
import { deleteMessage, deleteReview, setMessageRead } from "@/actions/admin";
import { ActionButton, ConfirmButton } from "@/components/admin/controls";
import { Badge, SampleTag, Stars } from "@/components/ui/bits";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/format";

export const metadata: Metadata = { title: "Зурвас, сэтгэгдэл" };

export default async function AdminMessages() {
  await requireAdmin();
  const [messages, reviews] = await Promise.all([
    db.contactMessage.findMany({ orderBy: [{ isRead: "asc" }, { createdAt: "desc" }], take: 100 }),
    db.review.findMany({ orderBy: { createdAt: "desc" }, take: 100, include: { product: { select: { name: true, slug: true } } } }),
  ]);
  return (
    <>
      <h1 className="h-section">Зурвас, сэтгэгдэл</h1>
      <section aria-labelledby="msgs" className="panel mt-6">
        <h2 id="msgs" className="text-lg font-bold">Зурвас</h2>
        {messages.length === 0 && <p className="mt-2 text-mute">Зурвас ирээгүй байна.</p>}
        <ul className="divide-y divide-line">
          {messages.map((m) => (
            <li key={m.id} className="flex flex-wrap justify-between gap-4 py-4">
              <div className="min-w-0 flex-1 basis-72">
                <p className="flex flex-wrap items-center gap-2"><span className="font-semibold">{m.name}</span><span className="text-mute">{m.contact}, {formatDateTime(m.createdAt)}</span>{!m.isRead && <Badge tone="blue">Шинэ</Badge>}</p>
                <p className="mt-1.5 max-w-[70ch] whitespace-pre-line break-words">{m.message}</p>
              </div>
              <div className="flex items-start gap-2"><ActionButton action={setMessageRead.bind(null, m.id, !m.isRead)}>{m.isRead ? "Уншаагүй болгох" : "Уншсан"}</ActionButton><ConfirmButton action={deleteMessage.bind(null, m.id)} title="Зурвасыг устгах уу?" text="Буцаах боломжгүй." confirm="Устгах">Устгах</ConfirmButton></div>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="revs" className="panel mt-5">
        <h2 id="revs" className="text-lg font-bold">Сэтгэгдэл</h2>
        {reviews.length === 0 && <p className="mt-2 text-mute">Сэтгэгдэл алга.</p>}
        <ul className="divide-y divide-line">
          {reviews.map((r) => (
            <li key={r.id} className="flex flex-wrap justify-between gap-4 py-4">
              <div className="min-w-0 flex-1 basis-72">
                <p className="flex flex-wrap items-center gap-2"><Stars value={r.rating} /><span className="font-semibold">{r.authorName}</span>{r.isSample && <SampleTag />}<Link href={`/products/${r.product.slug}`} className="link text-mute">{r.product.name}</Link></p>
                <p className="mt-1.5 max-w-[70ch] whitespace-pre-line break-words">{r.comment}</p>
              </div>
              <ConfirmButton action={deleteReview.bind(null, r.id)} title="Сэтгэгдлийг устгах уу?" text="Дэлгүүрийн хуудаснаас бүрмөсөн алга болно." confirm="Устгах">Устгах</ConfirmButton>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
