import "server-only";
import { z } from "zod";
import type { QPayProvider } from "./types";

const envSchema = z.object({
  QPAY_BASE_URL: z.url().default("https://merchant.qpay.mn/v2"),
  QPAY_USERNAME: z.string().min(1),
  QPAY_PASSWORD: z.string().min(1),
  QPAY_INVOICE_CODE: z.string().min(1),
});
const tokenSchema = z.object({ access_token: z.string(), expires_in: z.coerce.number() });
const invoiceSchema = z.object({
  invoice_id: z.string(),
  qr_text: z.string(),
  urls: z.array(z.object({ name: z.string(), link: z.string() })).default([]),
});
const checkSchema = z.object({ count: z.coerce.number(), paid_amount: z.coerce.number().optional() });

let token: { value: string; expiresAt: number } | null = null;

/** QPay Merchant API v2 */
export function createLiveProvider(): QPayProvider {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) throw new Error(`QPAY_MODE=live боловч .env дутуу: ${parsed.error.issues.map((i) => i.path.join(".")).join(", ")}`);
  const env = parsed.data;

  async function request(path: string, auth: string, body?: unknown): Promise<unknown> {
    const res = await fetch(`${env.QPAY_BASE_URL}${path}`, {
      method: "POST",
      headers: { Authorization: auth, "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) throw new Error(`QPay ${path}: HTTP ${res.status}`);
    return res.json();
  }

  async function bearer() {
    if (!token || token.expiresAt < Date.now() + 60_000) {
      const basic = Buffer.from(`${env.QPAY_USERNAME}:${env.QPAY_PASSWORD}`).toString("base64");
      const t = tokenSchema.parse(await request("/auth/token", `Basic ${basic}`));
      // expires_in нь дуусах агшин (unix секунд) эсвэл үргэлжлэх хугацаа аль нь ч байсан зөв тооцно
      token = { value: t.access_token, expiresAt: t.expires_in > 1_000_000_000 ? t.expires_in * 1000 : Date.now() + t.expires_in * 1000 };
    }
    return `Bearer ${token.value}`;
  }

  return {
    isTest: false,
    async createInvoice({ orderNumber, amount, callbackUrl }) {
      const r = invoiceSchema.parse(
        await request("/invoice", await bearer(), {
          invoice_code: env.QPAY_INVOICE_CODE,
          sender_invoice_no: orderNumber,
          invoice_receiver_code: "terminal",
          invoice_description: `BROTHERS ${orderNumber}`,
          amount,
          callback_url: callbackUrl,
        }),
      );
      return { invoiceId: r.invoice_id, qrText: r.qr_text, links: r.urls };
    },
    async getPaidAmount(invoiceId) {
      const r = checkSchema.parse(await request("/payment/check", await bearer(), { object_type: "INVOICE", object_id: invoiceId, offset: { page_number: 1, page_limit: 100 } }));
      return r.count > 0 ? (r.paid_amount ?? 0) : 0;
    },
  };
}
