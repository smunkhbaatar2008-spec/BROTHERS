"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { placeOrder } from "@/actions/checkout";
import { EmptyState } from "@/components/ui/bits";
import { Field, FormMessage, Note, Select, TextArea } from "@/components/ui/form";
import { LeadNotice } from "@/components/ui/lead-notice";
import { DELIVERY, LEAD_DAYS } from "@/config/shop";
import { PROVINCES, UB_DISTRICTS, type DeliveryMethod, type PaymentMethod } from "@/lib/constants";
import { formatPrice } from "@/lib/format";
import type { ActionState } from "@/lib/validation";
import { CartSkeleton, QuoteError } from "./cart-view";
import { useCart } from "./store";
import { Totals } from "./summary";
import { useQuote } from "./use-quote";

/** crypto.randomUUID нь зөвхөн HTTPS/localhost дээр байдаг тул getRandomValues-ээр үүсгэнэ */
function uuid() {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return [h.slice(0, 8), h.slice(8, 12), h.slice(12, 16), h.slice(16, 20), h.slice(20)].join("-");
}

const option = "flex cursor-pointer items-start gap-3 rounded-lg border border-[#8d919c] p-4 transition-colors hover:border-ink hover:bg-mist has-checked:border-blue has-checked:bg-blue-tint has-checked:ring-1 has-checked:ring-blue has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-blue";

export function CheckoutForm({ defaults, qpayTest, guest }: { defaults: { name: string; phone: string; email: string }; qpayTest: boolean; guest: boolean }) {
  const [delivery, setDelivery] = useState<DeliveryMethod>("UB");
  const [payment, setPayment] = useState<PaymentMethod>("QPAY");
  const [state, setState] = useState<ActionState>(null);
  const [pending, start] = useTransition();
  const [done, setDone] = useState(false);
  const [orderKey] = useState(uuid);
  const top = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { quote, loading, error, empty, retry } = useQuote(delivery);
  const errors = state?.errors ?? {};

  if (done) return <p role="status" className="py-20 text-center text-lg">Захиалга хүлээн авлаа. Баталгаажуулах хуудас нээгдэж байна…</p>;
  if (empty) return <EmptyState title="Сагс хоосон байна" text="Захиалга өгөхийн тулд эхлээд бараа сагслаарай." action={{ label: "Бараа үзэх", href: "/products" }} />;
  if (!quote) return error ? <QuoteError retry={retry} /> : <CartSkeleton />;

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const { lines, coupon, clear } = useCart.getState();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    start(async () => {
      const result = await placeOrder({ ...f, idempotencyKey: orderKey, lines, couponCode: quote?.coupon?.ok ? coupon : undefined, expectedTotal: quote?.total, deliveryMethod: delivery, paymentMethod: payment }).catch(() => ({ ok: false, message: "Сервертэй холбогдож чадсангүй. Дахин оролдоно уу.", url: undefined }));
      if (result.ok && result.url) {
        setDone(true);
        clear();
        router.push(result.url);
      } else {
        setState(result);
        retry();
        top.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-10 lg:grid-cols-[1.6fr_1fr] lg:items-start">
      <div className="space-y-10">
        <div ref={top} className="space-y-4">
          {guest && <p className="rounded-lg bg-blue-tint px-4 py-3"><b>Бүртгэл шаардлагагүй.</b> Утас, хаягаа бичээд шууд захиална. Бүртгэлтэй бол <Link href="/login?next=/checkout" className="link font-semibold">нэвтэрч</Link> болно.</p>}
          <FormMessage state={state} />
        </div>

        <section aria-labelledby="who">
          <h2 id="who" className="mb-4 text-2xl font-bold">Хэн хүлээж авах вэ</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Нэр" name="customerName" defaultValue={defaults.name} autoComplete="name" required error={errors.customerName} />
            <Field label="Утас" name="phone" type="tel" inputMode="tel" defaultValue={defaults.phone} autoComplete="tel" required placeholder="8 оронтой дугаар" error={errors.phone} />
            <Field label="Имэйл (заавал биш)" name="email" type="email" defaultValue={defaults.email} autoComplete="email" error={errors.email} className="sm:col-span-2" />
          </div>
        </section>

        <section aria-labelledby="where">
          <h2 id="where" className="mb-4 text-2xl font-bold">Хүргэлт</h2>
          <fieldset className="grid gap-3">
            <legend className="sr-only">Хүргэлтийн төрөл</legend>
            {(Object.entries(DELIVERY) as [DeliveryMethod, (typeof DELIVERY)[DeliveryMethod]][]).map(([k, d]) => (
              <label key={k} className={option}>
                <input type="radio" name="delivery" checked={delivery === k} onChange={() => setDelivery(k)} className="mt-0.5 size-5 accent-blue" />
                <span className="flex-1"><span className="block font-semibold">{d.label}</span><span className="text-sm text-mute">{d.time}{d.freeFrom !== null && `. ${formatPrice(d.freeFrom)}-өөс дээш бол үнэгүй`}</span></span>
                <span className="font-semibold tabular-nums">{formatPrice(d.fee)}</span>
              </label>
            ))}
          </fieldset>
          <LeadNotice className="mt-4" />
          <div className="mt-4 grid gap-4">
              <Select key={delivery} label={delivery === "UB" ? "Дүүрэг" : "Аймаг"} name="region" defaultValue="" required error={errors.region}>
                <option value="" disabled>Сонгоно уу</option>
                {(delivery === "UB" ? UB_DISTRICTS : PROVINCES).map((r) => <option key={r}>{r}</option>)}
              </Select>
            <TextArea label="Дэлгэрэнгүй хаяг" name="address" rows={3} maxLength={300} autoComplete="street-address" required placeholder={delivery === "UB" ? "Хороо, хороолол, байр, орц, давхар, тоот" : "Сум, баг, хаяг, унаагаар тавих заавар"} error={errors.address} />
          </div>
          <TextArea label="Нэмэлт тэмдэглэл (заавал биш)" name="note" rows={2} maxLength={300} error={errors.note} className="mt-4" />
        </section>

        <section aria-labelledby="pay">
          <h2 id="pay" className="mb-4 text-2xl font-bold">Төлбөр</h2>
          <fieldset className="grid gap-3">
            <legend className="sr-only">Төлбөрийн хэлбэр</legend>
            <label className={option}>
              <input type="radio" name="pay" checked={payment === "QPAY"} onChange={() => setPayment("QPAY")} className="mt-0.5 size-5 accent-blue" />
              <span>
                <span className="flex flex-wrap items-center gap-2 font-semibold">QPay {qpayTest && <span className="rounded bg-[#ffd666] px-2 py-0.5 text-sm text-[#4a3200]">Туршилтын горим</span>}</span>
                <span className="text-sm text-mute">{qpayTest ? "Жинхэнэ төлбөр хийгдэхгүй, мөнгө шилжихгүй." : "Дурын банкны апп-аар QR уншуулж төлнө."}</span>
              </span>
            </label>
            <label className={option}>
              <input type="radio" name="pay" checked={payment === "BANK_TRANSFER"} onChange={() => setPayment("BANK_TRANSFER")} className="mt-0.5 size-5 accent-blue" />
              <span><span className="block font-semibold">Дансаар шилжүүлэх</span><span className="text-sm text-mute">Дансны мэдээлэл дараагийн хуудсанд гарна. Гүйлгээг ажилтан шалгаж баталгаажуулна.</span></span>
            </label>
          </fieldset>
          <Note error={errors.paymentMethod} />
        </section>
      </div>

      <aside aria-label="Захиалгын дүн" className="panel space-y-6 lg:sticky lg:top-28">
        {error && <QuoteError retry={retry} />}
        <ul className="space-y-3">
          {quote.lines.map((l) => (
            <li key={l.variantId} className="flex justify-between gap-4">
              <span>{l.name} <span className="text-mute">({l.colorName}, {l.size}) × {l.quantity}</span></span>
              <span className="tabular-nums">{formatPrice(l.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <Totals quote={quote} loading={loading} deliveryKnown />
        {quote.coupon && !quote.coupon.ok && <p role="alert" className="text-sm font-medium text-danger">{quote.coupon.message}</p>}
        {quote.canCheckout ? (
          <button type="submit" disabled={pending || loading} className="btn-primary w-full">{pending ? "Захиалга илгээж байна…" : "Захиалга баталгаажуулах"}</button>
        ) : (
          <Link href="/cart" className="btn-dark w-full">Сагсаа засах</Link>
        )}
        <p className="text-sm text-mute">Бараа {LEAD_DAYS.min}–{LEAD_DAYS.max} хоногт ирэхийг болон <Link href="/shipping" className="link">хүргэлт ба буцаалтын нөхцөл</Link>-ийг зөвшөөрнө.</p>
      </aside>
    </form>
  );
}

