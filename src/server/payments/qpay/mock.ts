import "server-only";
import { randomUUID } from "node:crypto";
import type { QPayProvider } from "./types";

/** Туршилтын горим: QPay руу ямар ч хүсэлт явуулахгүй, мөнгө шилжихгүй */
export const mockProvider: QPayProvider = {
  isTest: true,
  async createInvoice({ orderNumber }) {
    return { invoiceId: `TEST-${randomUUID()}`, qrText: `BROTHERS туршилт ${orderNumber}. Энэ QR-аар төлбөр хийгдэхгүй.`, links: [] };
  },
  async getPaidAmount() {
    return 0;
  },
};
