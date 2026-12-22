export type QPayInvoice = { invoiceId: string; qrText: string; links: { name: string; link: string }[] };

/** QPay-ийн туршилтын болон жинхэнэ хувилбар хоёулаа үүнийг хэрэгжүүлнэ */
export interface QPayProvider {
  readonly isTest: boolean;
  createInvoice(input: { orderNumber: string; amount: number; callbackUrl: string }): Promise<QPayInvoice>;
  /** Төлсөн нийт дүн (төгрөг) */
  getPaidAmount(invoiceId: string): Promise<number>;
}
