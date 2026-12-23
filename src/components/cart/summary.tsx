"use client";

import { useState } from "react";
import { formatPrice } from "@/lib/format";
import type { Quote } from "@/server/pricing";
import { CloseIcon } from "@/components/ui/icons";
import { useCart } from "./store";

export function Totals({ quote, loading, deliveryKnown }: { quote: Quote; loading: boolean; deliveryKnown?: boolean }) {
  const row = "flex justify-between gap-4";
  return (
    <dl aria-busy={loading} className={`space-y-2.5 tabular-nums transition-opacity ${loading ? "opacity-50" : ""}`}>
      <div className={row}><dt>Барааны дүн</dt><dd>{formatPrice(quote.subtotal)}</dd></div>
      {quote.discount > 0 && <div className={`${row} text-blue`}><dt>Купон {quote.coupon?.code}</dt><dd>−{formatPrice(quote.discount)}</dd></div>}
      <div className={row}><dt>{deliveryKnown ? "Хүргэлт" : "Хүргэлт (Улаанбаатар)"}</dt><dd>{quote.deliveryFee ? formatPrice(quote.deliveryFee) : "Үнэгүй"}</dd></div>
      <div className={`${row} border-t border-line pt-3 text-xl font-bold`}><dt>Нийт</dt><dd data-testid="total">{formatPrice(quote.total)}</dd></div>
    </dl>
  );
}

export function CouponBox({ quote, loading }: { quote: Quote; loading: boolean }) {
  const { coupon, setCoupon } = useCart();
  const [code, setCode] = useState("");
  const result = quote.coupon?.code === coupon ? quote.coupon : null;

  if (coupon && result?.ok)
    return (
      <div className="flex items-center justify-between gap-3 rounded-lg bg-blue-tint py-1 pl-4 pr-1">
        <p role="status"><span className="font-semibold">{coupon}</span>: {result.message}</p>
        <button type="button" onClick={() => setCoupon("")} aria-label={`${coupon} купоныг хасах`} className="icon-btn hover:bg-paper"><CloseIcon className="size-4" /></button>
      </div>
    );
  return (
    <form onSubmit={(e) => { e.preventDefault(); const c = code.trim().toUpperCase(); if (c) setCoupon(c); }}>
      <label htmlFor="coupon" className="label">Купон код</label>
      <div className="flex gap-2">
        <input id="coupon" value={code} onChange={(e) => { setCode(e.target.value); if (coupon) setCoupon(""); }} maxLength={30} autoComplete="off" aria-invalid={Boolean(result && !result.ok)} aria-describedby="coupon-msg" className="input uppercase" />
        <button className="btn-outline" disabled={!code.trim() || loading}>Ашиглах</button>
      </div>
      <p id="coupon-msg" aria-live="polite" className="mt-1.5 text-sm font-medium text-danger">{coupon && !loading && result && !result.ok ? result.message : ""}</p>
    </form>
  );
}
