"use client";

import { useEffect, useState } from "react";
import type { DeliveryMethod } from "@/lib/constants";
import type { Quote } from "@/server/pricing";
import { useCart, useMounted } from "./store";

type Result = { key: string; quote: Quote | null; error: boolean };

/** Сагс, купон, хүргэлт өөрчлөгдөх бүрт серверээс бодит үнийг авна */
export function useQuote(deliveryMethod: DeliveryMethod) {
  const lines = useCart((s) => s.lines);
  const coupon = useCart((s) => s.coupon);
  const mounted = useMounted();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result>({ key: "", quote: null, error: false });
  const body = JSON.stringify({ lines, couponCode: coupon || undefined, deliveryMethod });
  const key = `${attempt}:${body}`;

  useEffect(() => {
    if (!mounted) return;
    const ctrl = new AbortController();
    fetch("/api/cart/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body, signal: ctrl.signal })
      .then((r) => (r.ok ? (r.json() as Promise<Quote>) : Promise.reject(new Error(String(r.status)))))
      .then((quote) => setResult({ key, quote, error: false }))
      .catch(() => !ctrl.signal.aborted && setResult((p) => ({ key, quote: p.quote, error: true })));
    return () => ctrl.abort();
  }, [key, body, mounted]);

  return { quote: result.quote, error: result.error && result.key === key, loading: result.key !== key, empty: mounted && lines.length === 0, retry: () => setAttempt((n) => n + 1) };
}
