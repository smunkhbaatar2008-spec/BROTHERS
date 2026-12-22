"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { EmptyState } from "@/components/ui/bits";
import { MinusIcon, PlusIcon, TrashIcon } from "@/components/ui/icons";
import { MAX_QTY } from "@/config/shop";
import { formatPrice } from "@/lib/format";
import { LeadNotice } from "@/components/ui/lead-notice";
import { useCart } from "./store";
import { CouponBox, Totals } from "./summary";
import { useQuote } from "./use-quote";

export function QuoteError({ retry }: { retry: () => void }) {
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#fde9e8] px-5 py-4 text-danger">
      <p className="font-medium">Үнийг шалгаж чадсангүй. Интернэт холболтоо шалгана уу.</p>
      <button type="button" onClick={retry} className="btn-danger btn-sm">Дахин оролдох</button>
    </div>
  );
}

export function CartSkeleton() {
  return (
    <div role="status" className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
      <span className="sr-only">Сагс ачаалж байна</span>
      <div className="space-y-4">{[0, 1].map((i) => <div key={i} className="skeleton h-36 rounded-lg" />)}</div>
      <div className="skeleton h-72 rounded-xl" />
    </div>
  );
}

export function CartView() {
  const { quote, loading, error, empty, retry } = useQuote("UB");
  const lines = useCart((s) => s.lines);
  const { setQuantity, remove } = useCart.getState();

  if (empty) return <EmptyState title="Сагс хоосон байна" text="Таалагдсан бараагаа «Сагслах» товчоор энд нэмээрэй." action={{ label: "Бараа үзэх", href: "/products" }} />;
  if (!quote) return error ? <QuoteError retry={retry} /> : <CartSkeleton />;

  const shown = quote.lines.filter((l) => lines.some((x) => x.variantId === l.variantId));
  const missing = quote.missing.filter((id) => lines.some((x) => x.variantId === id));
  return (
    <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr] lg:items-start">
      <div>
        {error && <div className="mb-5"><QuoteError retry={retry} /></div>}
        {missing.length > 0 && (
          <div role="alert" className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#fff1cf] px-5 py-4 text-[#6b4700]">
            <p className="font-medium">{missing.length} бараа зарагдахаа больсон байна.</p>
            <button type="button" onClick={() => remove(missing)} className="font-semibold underline underline-offset-4 hover:no-underline">Сагснаас хасах</button>
          </div>
        )}
        <ul className="border-t border-line">
          <AnimatePresence initial={false}>
            {shown.map((l) => {
              const quantity = lines.find((x) => x.variantId === l.variantId)?.quantity ?? l.quantity;
              return (
                <motion.li key={l.variantId} layout exit={{ opacity: 0, x: -40 }} className="flex gap-4 border-b border-line py-5 sm:gap-6">
                  <Link href={`/products/${l.slug}`} className="relative aspect-[4/5] w-24 shrink-0 self-start overflow-hidden rounded bg-mist sm:w-28" aria-label={l.name}>
                    {l.image && <Image src={l.image} alt="" fill sizes="112px" className="object-cover transition-transform duration-500 hover:scale-105" />}
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex justify-between gap-3">
                      <div>
                        <h2 className="font-semibold leading-snug sm:text-lg"><Link href={`/products/${l.slug}`} className="underline-offset-4 hover:text-blue hover:underline">{l.name}</Link></h2>
                        <p className="mt-1 text-mute">{l.colorName}, {l.size}</p>
                        <p className="mt-1 tabular-nums">{formatPrice(l.unitPrice)} {l.unitPrice < l.price && <s className="text-sm text-mute">{formatPrice(l.price)}</s>}</p>
                      </div>
                      <button type="button" onClick={() => remove([l.variantId])} aria-label={`${l.name}, ${l.size}: сагснаас устгах`} className="icon-btn -mr-2 -mt-2 text-mute hover:bg-[#fde9e8] hover:text-danger"><TrashIcon /></button>
                    </div>
                    <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                      <div role="group" aria-label={`${l.name}: тоо ширхэг`} className="flex items-center rounded-full border border-[#8d919c]">
                        <button type="button" onClick={() => setQuantity(l.variantId, quantity - 1)} disabled={quantity <= 1} aria-label="Хасах" className="icon-btn hover:bg-mist disabled:text-fog"><MinusIcon className="size-4" /></button>
                        <output className="w-6 text-center font-semibold tabular-nums">{quantity}</output>
                        <button type="button" onClick={() => setQuantity(l.variantId, quantity + 1)} disabled={quantity >= MAX_QTY} aria-label="Нэмэх" className="icon-btn hover:bg-mist disabled:text-fog"><PlusIcon className="size-4" /></button>
                      </div>
                      <p className="font-bold tabular-nums">{formatPrice(l.unitPrice * quantity)}</p>
                    </div>
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
        <Link href="/products" className="link mt-5 inline-block font-semibold">Дэлгүүр лүү буцах</Link>
      </div>
      <aside aria-label="Төлбөрийн дүн" className="panel space-y-6 lg:sticky lg:top-28">
        <LeadNotice />
        <CouponBox quote={quote} loading={loading} />
        <Totals quote={quote} loading={loading} />
        {quote.canCheckout ? <Link href="/checkout" className="btn-primary w-full">Захиалга өгөх</Link> : <button type="button" disabled className="btn-primary w-full">Сагсаа засаад үргэлжлүүлнэ үү</button>}
        <p className="!mt-3 text-center text-sm text-mute">Бүртгэлгүйгээр шууд захиалж болно</p>
      </aside>
    </div>
  );
}
